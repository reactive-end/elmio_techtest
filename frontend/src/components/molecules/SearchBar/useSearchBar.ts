import { useState, useCallback, useEffect } from 'react'
import { useTodoStore } from '@/store/todo.store'

/**
 * Hook para gestionar la barra de búsqueda de tareas
 * Implementa debounce de 300ms para optimizar las búsquedas
 * @returns Estado del input y funciones para manejar cambios y limpieza
 */
export function useSearchBar() {
  const { search, setSearch, fetchTodos } = useTodoStore()
  const [inputValue, setInputValue] = useState(search)

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (inputValue !== search) {
        setSearch(inputValue)
        fetchTodos({ search: inputValue, page: 1 })
      }
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [inputValue, search, setSearch, fetchTodos])

  const handleChange = useCallback((value: string) => {
    setInputValue(value)
  }, [])

  const handleClear = useCallback(() => {
    setInputValue('')
    setSearch('')
    fetchTodos({ search: '', page: 1 })
  }, [setSearch, fetchTodos])

  return {
    inputValue,
    handleChange,
    handleClear,
  }
}
