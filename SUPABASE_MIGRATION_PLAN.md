# Plan: migrar de Notion a Supabase Postgres

Fecha del plan: 2026-08-18. Para ejecutarse en una sesión nueva, dedicada, sin interrupciones.

## Objetivo

Reemplazar Notion como almacén de datos para Tareas, Hábitos, Habit Log y Notes con tablas nativas de Postgres en Supabase. El Google Calendar (`calendar-proxy`) **no se toca** — eso es data externa de Google, no "tuya" para migrar.

## Bug conocido a resolver como parte de esta migración

El calendario de hábitos (`HabitCalendar` / `CalendarGrid`) no está marcando correctamente todos los días que deberían estar marcados — reportado el 2026-08-18, sin diagnosticar todavía. Antes de dar la migración por terminada, verificar específicamente:
- Que `getHabitLogForYear` esté trayendo *todas* las entradas del año (revisar la paginación con `cursor`/`has_more`).
- Que el filtro `Habit relation contains habitPageId` en Notion no esté excluyendo entradas válidas.
- Que `doneSet` en `CalendarGrid.jsx` esté comparando las fechas en el mismo formato que las claves que genera `buildWeeks` (posible desfase de zona horaria entre el `dateStr` guardado y el `dateStr` calculado para cada celda).

Con la reescritura contra Postgres (paso 5-6 abajo) esta clase de bug debería desaparecer sola, pero hay que confirmarlo explícitamente en el checklist de pruebas (paso 9), no asumir que se arregló solo.

## Estado actual (inventario)

**Bases de datos en Notion:**
- `Tareas`: Name (title), Status (select: Pendiente/En curso/Hecho), Tag (select: Trámite/Personal/Clase), Due (date), Completed Date (date)
- `Hábitos`: Name (title), Streak (number), Done Today (checkbox), Last Completed (date), Color (select, 8 opciones curadas)
- `Habit Log`: Name (title), Date (date), Habit (relation → Hábitos)
- `Notes`: Name (title), Date (date), Note (rich_text)

**Acceso:** todo pasa por la Edge Function `notion-proxy` (proxy genérico sin restricciones), invocada desde `src/lib/api.js`. Esa función se puede borrar al terminar la migración (o dejar sin usar).

**Se queda igual:** `calendar-proxy` (Google Calendar), Supabase Auth (ya es el gate de acceso), todos los componentes/hooks de React (los nombres de función no cambian, solo su implementación interna).

**Datos reales a migrar:** unas cuantas tareas, 3 hábitos (Gym/coral, l/sky, leer/mint, con rachas y Last Completed reales), entradas en Habit Log, al menos 1 nota diaria ya escrita.

**Funciones actuales en `src/lib/api.js`** (todas necesitan reescribirse contra Supabase):
`getTasksWithoutDueDate`, `getAllTasks`, `getCompletedTasksInRange`, `updateTaskStatus`, `createTask`, `updateTask`, `deleteTask`, `getHabits`, `createHabit`, `toggleHabit`, `updateHabit`, `deleteHabit`, `logHabitDay`, `unlogHabitDay`, `getHabitLogForYear`, `getNoteForDate`, `getAllNotes`, `saveNote`.

## Schema objetivo en Postgres

```sql
create table tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null default auth.uid(),
  name text not null,
  status text not null default 'Pendiente' check (status in ('Pendiente','En curso','Hecho')),
  tag text check (tag in ('Trámite','Personal','Clase') or tag is null),
  due timestamptz,
  completed_at date,
  created_at timestamptz default now()
);

create table habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null default auth.uid(),
  name text not null,
  color text not null,
  streak int not null default 0,
  last_completed date,
  created_at timestamptz default now()
);

create table habit_log (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid references habits(id) on delete cascade not null,
  user_id uuid references auth.users not null default auth.uid(),
  date date not null,
  unique (habit_id, date)
);

create table notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null default auth.uid(),
  date date not null,
  content text not null default '',
  unique (user_id, date)
);

alter table tasks enable row level security;
alter table habits enable row level security;
alter table habit_log enable row level security;
alter table notes enable row level security;

create policy "own rows" on tasks for all using (auth.uid() = user_id);
create policy "own rows" on habits for all using (auth.uid() = user_id);
create policy "own rows" on habit_log for all using (auth.uid() = user_id);
create policy "own rows" on notes for all using (auth.uid() = user_id);
```

`user_id` en `habit_log` está denormalizado (en vez de solo depender de `habit_id`) a propósito, para que la política RLS sea directa y rápida, sin subquery.

## Pasos de ejecución (en orden)

1. **Crear el schema** en Supabase (SQL editor o archivo de migración) — tablas + RLS + índices en `user_id`, `due`, `date`.
2. **Exportar los datos actuales de Notion** (leer todas las filas de las 4 bases vía la integración de Notion).
3. **Script de migración** (uno solo, desechable) que mapea cada campo de Notion → columna de Postgres e inserta todo, atado a tu `auth.users.id`.
4. **Verificar los datos migrados** contra Notion antes de seguir (rachas, colores, fechas, texto de notas).
5. **Reescribir `src/lib/api.js`** — cada función pasa de `notionRequest(...)` a `supabase.from('tasks').select/insert/update/delete()`. Es casi 1:1, función por función. Los hooks en `src/hooks/*.js` no deberían necesitar cambios (llaman a las mismas funciones por nombre).
6. **Aprovechar para simplificar** — aquí es donde se cae la deuda técnica que arrastramos hoy:
   - El filtrado de "tareas de hoy" deja de ser un hack en el cliente (`dueDateStr` comparando en JS) y vuelve a ser un `where due::date = $1` real.
   - Habit Log deja de depender de relaciones de Notion — pasa a ser un `habit_id` foráneo normal.
   - Se elimina `localOffsetString()` y toda la fricción de zona horaria — `timestamptz` de Postgres lo maneja nativo.
   - Se elimina la confusión data-source-ID vs database-ID que ya nos mordió dos veces.
7. **Borrar (o dejar inactiva) la Edge Function `notion-proxy`** — ya no se necesita. `calendar-proxy` se queda.
8. **Actualizar variables de entorno** — quitar todas las `VITE_NOTION_*` (local y Vercel producción). Ya no hacen falta.
9. **Reprobar todo el flujo**: crear/editar/borrar tarea, crear/editar/borrar hábito con color, marcar hábito (solo hoy, solo-lectura en días pasados), calendario (filtro por hábito + tabs de año + layout de dos mitades), historial de tareas con filtros, Kanban, gráfica de progreso (semana/mes/año), Nota del Día + historial.
10. **Deploy a producción** una vez verificado todo localmente.

## Riesgos

- **No borrar nada de Notion** hasta confirmar que los datos migrados a Postgres están completos y correctos — Notion se queda como respaldo de solo lectura durante la transición.
- Esta es la reescritura más grande de toda la sesión — toca cada feature construida hoy. Mejor en una sola sentada dedicada, con tiempo de sobra para reprobar, no repartida entre interrupciones.
- El `unique (habit_id, date)` en `habit_log` por fin hace cumplir a nivel de base de datos algo que hoy solo se cuida desde la app.

## Nota sobre multi-perfil

Con RLS ya armado (paso 1), soportar más de un usuario con datos separados —lo que preguntaste antes— queda prácticamente resuelto de gratis: cada fila ya está atada a `auth.uid()`. Si en el futuro quieres agregar perfiles, es una extensión natural de este mismo trabajo, no algo aparte.
