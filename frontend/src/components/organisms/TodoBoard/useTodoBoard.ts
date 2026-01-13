import { useState, useEffect } from 'react'
import { useTodoStore } from '@/store/todo.store'

/**
 * Hook para gestionar el tablero de tareas (sticky notes)
 * Controla la carga inicial de tareas, estado del modal y manejo de errores
 * @returns Estado del tablero y funciones para controlar el modal
 */
export function useTodoBoard() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const {
    todos,
    total,
    isLoading,
    error,
    fetchTodos,
    clearError,
  } = useTodoStore()

  useEffect(() => {
    fetchTodos({ limit: 50 })
  }, [fetchTodos])

  const openModal = () => setIsModalOpen(true)
  const closeModal = () => setIsModalOpen(false)
  const handleRetry = () => fetchTodos({ limit: 50 })

  return {
    todos,
    total,
    isLoading,
    error,
    isModalOpen,
    openModal,
    closeModal,
    clearError,
    handleRetry,
  }
}
