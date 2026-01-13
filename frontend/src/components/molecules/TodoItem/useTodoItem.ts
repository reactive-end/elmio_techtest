import { useState, useCallback } from 'react'
import { useTodoStore } from '@/store/todo.store'
import type { Todo } from '@/types/todo.types'

/**
 * Hook para gestionar las acciones de un item de tarea
 * Maneja edición, eliminación, toggle de completado y estado local
 * @param todo - Objeto de tarea a gestionar
 * @returns Estado de edición y funciones de control
 */
export function useTodoItem(todo: Todo) {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(todo.title)
  const [editDescription, setEditDescription] = useState(todo.description || '')

  const { toggleTodo, updateTodo, deleteTodo } = useTodoStore()

  const handleToggle = useCallback(() => {
    toggleTodo(todo.id, !todo.isCompleted)
  }, [todo.id, todo.isCompleted, toggleTodo])

  const handleDelete = useCallback(() => {
    deleteTodo(todo.id)
  }, [todo.id, deleteTodo])

  const handleEdit = useCallback(() => {
    setEditTitle(todo.title)
    setEditDescription(todo.description || '')
    setIsEditing(true)
  }, [todo.title, todo.description])

  const handleSave = useCallback(async () => {
    if (editTitle.trim()) {
      await updateTodo(todo.id, {
        title: editTitle.trim(),
        description: editDescription.trim() || undefined,
      })
      setIsEditing(false)
    }
  }, [todo.id, editTitle, editDescription, updateTodo])

  const handleCancel = useCallback(() => {
    setEditTitle(todo.title)
    setEditDescription(todo.description || '')
    setIsEditing(false)
  }, [todo.title, todo.description])

  return {
    isEditing,
    editTitle,
    editDescription,
    setEditTitle,
    setEditDescription,
    handleToggle,
    handleDelete,
    handleEdit,
    handleSave,
    handleCancel,
  }
}
