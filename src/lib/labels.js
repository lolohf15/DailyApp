export const STATUSES = ['Pendiente', 'En curso', 'Hecho']
export const TAGS = ['Trámite', 'Personal', 'Clase']

const STATUS_LABELS = {
  'Pendiente': 'Pending',
  'En curso': 'In Progress',
  'Hecho': 'Done',
}

const TAG_LABELS = {
  'Trámite': 'Errand',
  'Personal': 'Personal',
  'Clase': 'Class',
}

export function statusLabel(value) {
  return STATUS_LABELS[value] || value
}

export function tagLabel(value) {
  return TAG_LABELS[value] || value
}
