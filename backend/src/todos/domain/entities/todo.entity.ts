/**
 * Entidad Todo que representa una tarea en el dominio
 */
export class Todo {
  /** ID único de la tarea */
  readonly id: string
  /** Título de la tarea */
  title: string
  /** Descripción de la tarea */
  description: string
  /** Estado de completado de la tarea */
  isCompleted: boolean
  /** Fecha de creación (inmutable) */
  readonly createdAt: Date
  /** Fecha de última actualización */
  updatedAt: Date

  /**
   * Constructor de la entidad Todo
   * @param params - Parámetros de inicialización
   */
  constructor(params: {
    id: string
    title: string
    description?: string
    isCompleted?: boolean
    createdAt?: Date
    updatedAt?: Date
  }) {
    this.id = params.id
    this.title = params.title
    this.description = params.description ?? ''
    this.isCompleted = params.isCompleted ?? false
    this.createdAt = params.createdAt ?? new Date()
    this.updatedAt = params.updatedAt ?? new Date()
  }

  /**
   * Marca la tarea como completada
   */
  markAsCompleted(): void {
    this.isCompleted = true
    this.updatedAt = new Date()
  }

  /**
   * Marca la tarea como no completada
   */
  markAsIncomplete(): void {
    this.isCompleted = false
    this.updatedAt = new Date()
  }

  /**
   * Actualiza los datos de la tarea
   * @param params - Parámetros a actualizar (título y/o descripción)
   */
  update(params: { title?: string; description?: string }): void {
    if (params.title !== undefined) {
      this.title = params.title
    }
    if (params.description !== undefined) {
      this.description = params.description
    }
    this.updatedAt = new Date()
  }
}
