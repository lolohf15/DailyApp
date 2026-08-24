import { useState, useEffect, useCallback } from 'react'
import { getHabits, toggleHabit, updateHabit, createHabit, deleteHabit, logHabitDay, unlogHabitDay, getHabitLogForYear } from '../lib/api'

export function habitName(habit) {
  return habit.name || ''
}

export function habitColor(habit) {
  return habit.color || null
}

export function useHabits(dateStr, isToday) {
  const [habits, setHabits] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refetch = useCallback(() => {
    setLoading(true)
    return getHabits()
      .then(setHabits)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { refetch() }, [refetch])

  const isDoneOnViewedDate = useCallback((habit) => {
    return habit.last_completed === dateStr
  }, [dateStr])

  const toggle = useCallback(async (id) => {
    if (!isToday) return
    const habit = habits.find(h => h.id === id)
    if (!habit) return

    const wasDone = isDoneOnViewedDate(habit)
    const doneToday = !wasDone
    const streak = habit.streak || 0

    setHabits(prev => prev.map(h =>
      h.id === id
        ? {
            ...h,
            streak: doneToday ? streak + 1 : Math.max(0, streak - 1),
            last_completed: doneToday ? dateStr : null,
          }
        : h
    ))

    await toggleHabit(id, doneToday, streak, dateStr)

    try {
      if (doneToday) await logHabitDay(id, dateStr)
      else await unlogHabitDay(id, dateStr)
    } catch (err) {
      console.error('Failed to sync habit log entry — calendar may be out of sync for this day', err)
    }
  }, [habits, isToday, isDoneOnViewedDate, dateStr])

  return { habits, loading, error, toggle, isDoneOnViewedDate, refetch }
}

export function useUpdateHabit() {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const save = useCallback(async (id, form) => {
    setSaving(true)
    setError(null)
    try {
      return await updateHabit(id, form)
    } catch (err) {
      setError(err)
      throw err
    } finally {
      setSaving(false)
    }
  }, [])

  return { save, saving, error }
}

export function useDeleteHabit() {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState(null)

  const remove = useCallback(async (id) => {
    setDeleting(true)
    setError(null)
    try {
      return await deleteHabit(id)
    } catch (err) {
      setError(err)
      throw err
    } finally {
      setDeleting(false)
    }
  }, [])

  return { remove, deleting, error }
}

export function useCreateHabit() {
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState(null)

  const create = useCallback(async (form) => {
    setCreating(true)
    setError(null)
    try {
      return await createHabit(form)
    } catch (err) {
      setError(err)
      throw err
    } finally {
      setCreating(false)
    }
  }, [])

  return { create, creating, error }
}

export function useHabitLog(habitId, year) {
  const [dates, setDates] = useState([])
  const [loading, setLoading] = useState(true)

  const refetch = useCallback(() => {
    if (!habitId) {
      setDates([])
      setLoading(false)
      return Promise.resolve()
    }
    setLoading(true)
    return getHabitLogForYear(habitId, year)
      .then(setDates)
      .catch(() => setDates([]))
      .finally(() => setLoading(false))
  }, [habitId, year])

  useEffect(() => { refetch() }, [refetch])

  return { dates, loading, refetch }
}
