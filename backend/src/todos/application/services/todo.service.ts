import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { v4 as uuidv4 } from 'uuid'
import { Todo } from '@domain/entities/todo.entity'
import { TODO_REPOSITORY } from '@domain/ports/todo.repository.port'
import type {
  PaginatedResult,
  PaginationParams,
  TodoRepositoryPort,
} from '@domain/ports/todo.repository.port'
import { CreateTodoDto } from '@application/dto/create-todo.dto'
import { UpdateTodoDto } from '@application/dto/update-todo.dto'

@Injectable()
export class TodoService {
  constructor(
    @Inject(TODO_REPOSITORY)
    private readonly todoRepository: TodoRepositoryPort,
  ) {}

  /**
   * Crea una nueva tarea
   * @param createTodoDto - Datos para crear la tarea
   * @returns La tarea creada
   */
  async create(createTodoDto: CreateTodoDto): Promise<Todo> {
    const todo = new Todo({
      id: uuidv4(),
      title: createTodoDto.title,
      description: createTodoDto.description,
    })

    return this.todoRepository.create(todo)
  }

  /**
   * Obtiene todas las tareas con paginación y búsqueda
   * @param params - Parámetros de paginación y búsqueda
   * @returns Lista paginada de tareas
   */
  async findAll(params: PaginationParams): Promise<PaginatedResult<Todo>> {
    return this.todoRepository.findAll(params)
  }

  /**
   * Busca una tarea por su ID
   * @param id - ID de la tarea a buscar
   * @returns La tarea encontrada
   * @throws NotFoundException si la tarea no existe
   */
  async findOne(id: string): Promise<Todo> {
    const todo = await this.todoRepository.findById(id)

    if (!todo) {
      throw new NotFoundException(`Tarea con ID "${id}" no encontrada`)
    }

    return todo
  }

  /**
   * Actualiza una tarea existente
   * @param id - ID de la tarea a actualizar
   * @param updateTodoDto - Datos a actualizar
   * @returns La tarea actualizada
   * @throws NotFoundException si la tarea no existe
   */
  async update(id: string, updateTodoDto: UpdateTodoDto): Promise<Todo> {
    const todo = await this.findOne(id)

    todo.update({
      title: updateTodoDto.title,
      description: updateTodoDto.description,
    })

    return this.todoRepository.update(todo)
  }

  /**
   * Cambia el estado de completado de una tarea
   * @param id - ID de la tarea a modificar
   * @param isCompleted - Nuevo estado de completado
   * @returns La tarea actualizada
   * @throws NotFoundException si la tarea no existe
   */
  async toggleComplete(id: string, isCompleted: boolean): Promise<Todo> {
    const todo = await this.findOne(id)

    if (isCompleted) {
      todo.markAsCompleted()
    } else {
      todo.markAsIncomplete()
    }

    return this.todoRepository.update(todo)
  }

  /**
   * Elimina una tarea
   * @param id - ID de la tarea a eliminar
   * @throws NotFoundException si la tarea no existe
   */
  async remove(id: string): Promise<void> {
    const todo = await this.findOne(id)
    await this.todoRepository.delete(todo.id)
  }
}
