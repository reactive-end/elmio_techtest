import { api } from './api'
import type {
  Todo,
  CreateTodoDto,
  UpdateTodoDto,
  PaginatedResponse,
  PaginationParams,
} from '@/types/todo.types'

/**
 * Servicio para gestionar operaciones CRUD de tareas (todos)
 * Proporciona métodos para interactuar con la API REST del backend
 */
export const todoService = {
  /**
   * Obtiene todas las tareas con paginación y filtros opcionales
   * @param params - Parámetros de paginación y búsqueda
   * @returns Respuesta paginada con las tareas
   */
  async getAll(params?: PaginationParams): Promise<PaginatedResponse> {
    const response = await api.get<PaginatedResponse>('/todos', { params })
    return response.data
  },

  /**
   * Obtiene una tarea específica por su ID
   * @param id - UUID de la tarea
   * @returns La tarea solicitada
   */
  async getById(id: string): Promise<Todo> {
    const response = await api.get<Todo>(`/todos/${id}`)
    return response.data
  },

  /**
   * Crea una nueva tarea
   * @param data - Datos de la tarea a crear
   * @returns La tarea creada
   */
  async create(data: CreateTodoDto): Promise<Todo> {
    const response = await api.post<Todo>('/todos', data)
    return response.data
  },

  /**
   * Actualiza una tarea existente
   * @param id - UUID de la tarea
   * @param data - Datos a actualizar
   * @returns La tarea actualizada
   */
  async update(id: string, data: UpdateTodoDto): Promise<Todo> {
    const response = await api.patch<Todo>(`/todos/${id}`, data)
    return response.data
  },

  /**
   * Alterna el estado de completado de una tarea
   * @param id - UUID de la tarea
   * @param isCompleted - Nuevo estado de completado
   * @returns La tarea actualizada
   */
  async toggleComplete(id: string, isCompleted: boolean): Promise<Todo> {
    const response = await api.patch<Todo>(`/todos/${id}/complete`, { isCompleted })
    return response.data
  },

  /**
   * Elimina una tarea
   * @param id - UUID de la tarea a eliminar
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/todos/${id}`)
  },
}
