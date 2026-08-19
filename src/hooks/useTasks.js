import { useState, useEffect, useCallback } from 'react'
import { getTasksForDate, getTasksInRange, getTasksWithoutDueDate, getAllTasks, updateTaskStatus, createTask, updateTask, deleteTask } from '../lib/api'

export function useTasksForDate(dateStr) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refetch = useCallback(() => {
    setLoading(true)
    return getTasksForDate(dateStr)
      .then(setTasks)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [dateStr])

  useEffect(() => { refetch() }, [refetch])

  const toggle = useCallback(async (id, currentStatus) => {
    const newStatus = currentStatus === 'Hecho' ? 'Pendiente' : 'Hecho'
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t))
    await updateTaskStatus(id, newStatus)
  }, [])

  return { tasks, loading, error, toggle, refetch }
}

export function useTasksInRange(startDateStr, endDateStr) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refetch = useCallback(() => {
    setLoading(true)
    return getTasksInRange(startDateStr, endDateStr)
      .then(setTasks)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [startDateStr, endDateStr])

  useEffect(() => { refetch() }, [refetch])

  const toggle = useCallback(async (id, currentStatus) => {
    const newStatus = currentStatus === 'Hecho' ? 'Pendiente' : 'Hecho'
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t))
    await updateTaskStatus(id, newStatus)
  }, [])

  return { tasks, loading, error, toggle, refetch }
}

export function useTasksWithoutDueDate() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refetch = useCallback(() => {
    setLoading(true)
    return getTasksWithoutDueDate()
      .then(setTasks)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { refetch() }, [refetch])

  const toggle = useCallback(async (id, currentStatus) => {
    const newStatus = currentStatus === 'Hecho' ? 'Pendiente' : 'Hecho'
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t))
    await updateTaskStatus(id, newStatus)
  }, [])

  return { tasks, loading, error, toggle, refetch }
}

export function useAllTasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refetch = useCallback(() => {
    setLoading(true)
    return getAllTasks()
      .then(setTasks)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { refetch() }, [refetch])

  const changeStatus = useCallback(async (id, newStatus) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t))
    await updateTaskStatus(id, newStatus)
  }, [])

  return { tasks, loading, error, changeStatus, refetch }
}

export function useCreateTask() {
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState(null)

  const create = useCallback(async (form) => {
    setCreating(true)
    setError(null)
    try {
      return await createTask(form)
    } catch (err) {
      setError(err)
      throw err
    } finally {
      setCreating(false)
    }
  }, [])

  return { create, creating, error }
}

export function useUpdateTask() {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const save = useCallback(async (id, form) => {
    setSaving(true)
    setError(null)
    try {
      return await updateTask(id, form)
    } catch (err) {
      setError(err)
      throw err
    } finally {
      setSaving(false)
    }
  }, [])

  return { save, saving, error }
}

export function useDeleteTask() {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState(null)

  const remove = useCallback(async (id) => {
    setDeleting(true)
    setError(null)
    try {
      return await deleteTask(id)
    } catch (err) {
      setError(err)
      throw err
    } finally {
      setDeleting(false)
    }
  }, [])

  return { remove, deleting, error }
}
