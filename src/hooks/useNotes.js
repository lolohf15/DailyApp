import { useState, useEffect, useCallback } from 'react'
import { getNoteForDate, getAllNotes, saveNote } from '../lib/api'

export function useNote(dateStr) {
  const [note, setNote] = useState(null)
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(() => {
    setLoading(true)
    return getNoteForDate(dateStr)
      .then(setNote)
      .catch(() => setNote(null))
      .finally(() => setLoading(false))
  }, [dateStr])

  useEffect(() => { refetch() }, [refetch])

  const save = useCallback(async (content) => {
    const result = await saveNote(dateStr, content)
    setNote(result)
    return result
  }, [dateStr])

  return { note, loading, save, refetch }
}

export function useAllNotes() {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(() => {
    setLoading(true)
    return getAllNotes()
      .then(setNotes)
      .catch(() => setNotes([]))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { refetch() }, [refetch])

  return { notes, loading, refetch }
}
