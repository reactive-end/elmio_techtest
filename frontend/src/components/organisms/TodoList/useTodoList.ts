import { useEffect } from 'react'
import { useTodoStore } from '@/store/todo.store'

/**
 * Hook para gestionar la lista de tareas con paginación
 * Carga automáticamente las tareas al montar el componente
 * @returns Estado de la lista y función para cambiar de página
 */
export function useTodoList() {
  const {
    todos,
    total,
    page,
    totalPages,
    isLoading,
    error,
    fetchTodos,
    setPage,
    clearError,
  } = useTodoStore()

  useEffect(() => {
    fetchTodos()
  }, [fetchTodos])

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    fetchTodos({ page: newPage })
  }

  return {
    todos,
    total,
    page,
    totalPages,
    isLoading,
    error,
    handlePageChange,
    clearError,
  }
}
