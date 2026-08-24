import { supabase } from './supabase'
import { todayStr, localDayBounds } from './date'

const CALENDAR_PROXY = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/calendar-proxy`

async function authHeaders() {
  const { data: { session } } = await supabase.auth.getSession()
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${session?.access_token}`,
  }
}

// Tasks

export async function getTasksForDate(dateStr) {
  const { start, end } = localDayBounds(dateStr)
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .gte('due', start)
    .lte('due', end)
    .order('due')
  if (error) throw error
  return data
}

export async function getTasksInRange(startDateStr, endDateStr) {
  const { start } = localDayBounds(startDateStr)
  const { end } = localDayBounds(endDateStr)
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .gte('due', start)
    .lte('due', end)
    .order('due')
  if (error) throw error
  return data
}

export async function getTasksWithoutDueDate() {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .is('due', null)
    .order('created_at')
  if (error) throw error
  return data
}

export async function getAllTasks() {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('due', { ascending: true, nullsFirst: false })
  if (error) throw error
  return data
}

export async function getCompletedTasksInRange(startDateStr, endDateStr) {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('status', 'Hecho')
    .gte('completed_at', startDateStr)
    .lte('completed_at', endDateStr)
    .order('completed_at')
  if (error) throw error
  return data
}

export async function updateTaskStatus(id, status) {
  const { error } = await supabase
    .from('tasks')
    .update({ status, completed_at: status === 'Hecho' ? todayStr() : null })
    .eq('id', id)
  if (error) throw error
}

export async function createTask({ name, tag, due, status }) {
  const { data, error } = await supabase
    .from('tasks')
    .insert({ name, tag: tag || null, due: due || null, status })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateTask(id, { name, tag, due, status }) {
  const patch = {}
  if (name !== undefined) patch.name = name
  if (tag !== undefined) patch.tag = tag || null
  if (due !== undefined) patch.due = due || null
  if (status !== undefined) {
    patch.status = status
    patch.completed_at = status === 'Hecho' ? todayStr() : null
  }
  const { error } = await supabase.from('tasks').update(patch).eq('id', id)
  if (error) throw error
}

export async function deleteTask(id) {
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) throw error
}

// Habits

export async function getHabits() {
  const { data, error } = await supabase.from('habits').select('*').order('name')
  if (error) throw error
  return data
}

export async function createHabit({ name, color }) {
  const { data, error } = await supabase
    .from('habits')
    .insert({ name, color, streak: 0, last_completed: null })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function toggleHabit(id, doneToday, currentStreak, dateStr) {
  const { error } = await supabase
    .from('habits')
    .update({
      streak: doneToday ? currentStreak + 1 : Math.max(0, currentStreak - 1),
      last_completed: doneToday ? dateStr : null,
    })
    .eq('id', id)
  if (error) throw error
}

export async function updateHabit(id, { name, streak, lastCompleted, color }) {
  const patch = {}
  if (name !== undefined) patch.name = name
  if (streak !== undefined) patch.streak = streak
  if (lastCompleted !== undefined) patch.last_completed = lastCompleted || null
  if (color !== undefined) patch.color = color
  const { error } = await supabase.from('habits').update(patch).eq('id', id)
  if (error) throw error
}

export async function deleteHabit(id) {
  const { error } = await supabase.from('habits').delete().eq('id', id)
  if (error) throw error
}

export async function logHabitDay(habitId, dateStr) {
  const { error } = await supabase
    .from('habit_log')
    .upsert({ habit_id: habitId, date: dateStr }, { onConflict: 'habit_id,date' })
  if (error) throw error
}

export async function unlogHabitDay(habitId, dateStr) {
  const { error } = await supabase
    .from('habit_log')
    .delete()
    .eq('habit_id', habitId)
    .eq('date', dateStr)
  if (error) throw error
}

export async function getHabitLogForYear(habitId, year) {
  const { data, error } = await supabase
    .from('habit_log')
    .select('date')
    .eq('habit_id', habitId)
    .gte('date', `${year}-01-01`)
    .lte('date', `${year}-12-31`)
  if (error) throw error
  return data.map(r => r.date)
}

// Notes

export async function getNoteForDate(dateStr) {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('date', dateStr)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function getAllNotes() {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .order('date', { ascending: false })
  if (error) throw error
  return data
}

export async function saveNote(dateStr, content) {
  const { data, error } = await supabase
    .from('notes')
    .upsert({ date: dateStr, content }, { onConflict: 'user_id,date' })
    .select()
    .single()
  if (error) throw error
  return data
}

// Push subscriptions

export async function subscribeToPush({ endpoint, p256dh, auth }) {
  const { error } = await supabase
    .from('push_subscriptions')
    .upsert({ endpoint, p256dh, auth_key: auth }, { onConflict: 'endpoint' })
  if (error) throw error
}

export async function unsubscribeFromPush(endpoint) {
  const { error } = await supabase.from('push_subscriptions').delete().eq('endpoint', endpoint)
  if (error) throw error
}

// Google Calendar (external data, not migrated — proxied through calendar-proxy)

export async function getCalendarEventsInRange(startDateStr, endDateStr) {
  const { start } = localDayBounds(startDateStr)
  const { end } = localDayBounds(endDateStr)
  const url = `${CALENDAR_PROXY}?timeMin=${encodeURIComponent(start)}&timeMax=${encodeURIComponent(end)}`
  const res = await fetch(url, { headers: await authHeaders() })
  if (!res.ok) return { items: [] }
  return res.json()
}

export async function getCalendarEvents(dateStr) {
  let url = CALENDAR_PROXY
  if (dateStr) {
    const { start, end } = localDayBounds(dateStr)
    url = `${CALENDAR_PROXY}?timeMin=${encodeURIComponent(start)}&timeMax=${encodeURIComponent(end)}`
  }
  const res = await fetch(url, {
    headers: await authHeaders(),
  })
  if (!res.ok) return { items: [] }
  return res.json()
}
