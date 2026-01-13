import { Todo } from '../entities/todo.entity'

export interface PaginationParams {
  page: number
  limit: number
  search?: string
}

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export const TODO_REPOSITORY = Symbol('TODO_REPOSITORY')

export interface TodoRepositoryPort {
  create(todo: Todo): Promise<Todo>
  findById(id: string): Promise<Todo | null>
  findAll(params: PaginationParams): Promise<PaginatedResult<Todo>>
  update(todo: Todo): Promise<Todo>
  delete(id: string): Promise<boolean>
}
