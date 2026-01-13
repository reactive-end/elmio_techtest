import { create } from 'zustand'
import type { Todo, CreateTodoDto, UpdateTodoDto, PaginationParams } from '@/types/todo.types'
import { todoService } from '@/services/todo.service'

/**
 * Estado global de la aplicación para gestión de tareas
 * Utiliza Zustand para manejo de estado reactivo
 */
interface TodoState {
  todos: Todo[]
  total: number
  page: number
  limit: number
  totalPages: number
  search: string
  isLoading: boolean
  error: string | null

  /** Obtiene las tareas del servidor con parámetros opcionales */
  fetchTodos: (params?: PaginationParams) => Promise<void>
  /** Crea una nueva tarea */
  createTodo: (data: CreateTodoDto) => Promise<void>
  /** Actualiza una tarea existente */
  updateTodo: (id: string, data: UpdateTodoDto) => Promise<void>
  /** Alterna el estado de completado de una tarea */
  toggleTodo: (id: string, isCompleted: boolean) => Promise<void>
  /** Elimina una tarea */
  deleteTodo: (id: string) => Promise<void>
  /** Establece el término de búsqueda */
  setSearch: (search: string) => void
  /** Establece la página actual */
  setPage: (page: number) => void
  /** Limpia el mensaje de error */
  clearError: () => void
}

/**
 * Hook de Zustand para acceder al estado global de tareas
 * Proporciona estado reactivo y acciones para gestionar tareas
 */
export const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 0,
  search: '',
  isLoading: false,
  error: null,

  fetchTodos: async (params?: PaginationParams) => {
    set({ isLoading: true, error: null })
    try {
      const { page, limit, search } = get()
      const response = await todoService.getAll({
        page: params?.page ?? page,
        limit: params?.limit ?? limit,
        search: (params?.search ?? search) || undefined,
      })
      set({
        todos: response.data,
        total: response.total,
        page: response.page,
        limit: response.limit,
        totalPages: response.totalPages,
        isLoading: false,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al cargar las tareas'
      set({ error: message, isLoading: false })
    }
  },

  createTodo: async (data: CreateTodoDto) => {
    set({ isLoading: true, error: null })
    try {
      await todoService.create(data)
      await get().fetchTodos()
      set({ isLoading: false })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al crear la tarea'
      set({ error: message, isLoading: false })
      throw error
    }
  },

  updateTodo: async (id: string, data: UpdateTodoDto) => {
    set({ isLoading: true, error: null })
    try {
      await todoService.update(id, data)
      await get().fetchTodos()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al actualizar la tarea'
      set({ error: message, isLoading: false })
    }
  },

  toggleTodo: async (id: string, isCompleted: boolean) => {
    set({ error: null })
    try {
      const updatedTodo = await todoService.toggleComplete(id, isCompleted)
      set((state) => ({
        todos: state.todos.map((todo) =>
          todo.id === id ? updatedTodo : todo
        ),
      }))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al actualizar el estado de la tarea'
      set({ error: message })
    }
  },

  deleteTodo: async (id: string) => {
    set({ isLoading: true, error: null })
    try {
      await todoService.delete(id)
      await get().fetchTodos()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al eliminar la tarea'
      set({ error: message, isLoading: false })
    }
  },

  setSearch: (search: string) => {
    set({ search, page: 1 })
  },

  setPage: (page: number) => {
    set({ page })
  },

  clearError: () => {
    set({ error: null })
  },
}))
