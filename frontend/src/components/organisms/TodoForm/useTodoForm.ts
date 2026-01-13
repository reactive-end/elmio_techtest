import { useState, useCallback } from 'react'
import { useTodoStore } from '@/store/todo.store'
import { CreateTodoSchema } from '@/types/todo.types'

/**
 * Hook para gestionar el formulario de creación de tareas
 * Incluye validación con Zod y manejo de estado de envío
 * @returns Estado del formulario y funciones de control
 */
export function useTodoForm() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { createTodo } = useTodoStore()

  const validate = useCallback(() => {
    const result = CreateTodoSchema.safeParse({ title, description: description || undefined })
    if (!result.success) {
      const fieldErrors: { title?: string; description?: string } = {}
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as 'title' | 'description'
        fieldErrors[field] = issue.message
      })
      setErrors(fieldErrors)
      return false
    }
    setErrors({})
    return true
  }, [title, description])

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validate()) return

    setIsSubmitting(true)
    try {
      await createTodo({
        title: title.trim(),
        description: description.trim() || undefined,
      })
      setTitle('')
      setDescription('')
    } finally {
      setIsSubmitting(false)
    }
  }, [title, description, validate, createTodo])

  return {
    title,
    description,
    errors,
    isSubmitting,
    setTitle,
    setDescription,
    handleSubmit,
  }
}
