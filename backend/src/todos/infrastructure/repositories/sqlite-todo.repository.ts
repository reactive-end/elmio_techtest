import { Injectable, OnModuleInit } from '@nestjs/common'
import Database from 'better-sqlite3'
import { Todo } from '@domain/entities/todo.entity'
import type {
  PaginatedResult,
  PaginationParams,
  TodoRepositoryPort,
} from '@domain/ports/todo.repository.port'

/**
 * Interfaz para representar una fila de la tabla todos en SQLite
 */
interface TodoRow {
  id: string
  title: string
  description: string
  is_completed: number
  created_at: string
  updated_at: string
}

/**
 * Repositorio SQLite para persistencia de tareas
 */
@Injectable()
export class SqliteTodoRepository implements TodoRepositoryPort, OnModuleInit {
  private db: Database.Database

  /**
   * Inicializa la base de datos y crea la tabla si no existe
   */
  onModuleInit() {
    this.db = new Database('todos.db')
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS todos (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT DEFAULT '',
        is_completed INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `)
  }

  /**
   * Crea una nueva tarea en la base de datos
   * @param todo - Tarea a crear
   * @returns La tarea creada
   */
  async create(todo: Todo): Promise<Todo> {
    const stmt = this.db.prepare(`
      INSERT INTO todos (id, title, description, is_completed, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `)

    stmt.run(
      todo.id,
      todo.title,
      todo.description,
      todo.isCompleted ? 1 : 0,
      todo.createdAt.toISOString(),
      todo.updatedAt.toISOString(),
    )

    return todo
  }

  /**
   * Busca una tarea por su ID
   * @param id - ID de la tarea a buscar
   * @returns La tarea encontrada o null si no existe
   */
  async findById(id: string): Promise<Todo | null> {
    const stmt = this.db.prepare('SELECT * FROM todos WHERE id = ?')
    const row = stmt.get(id) as TodoRow | undefined

    if (!row) {
      return null
    }

    return this.mapRowToTodo(row)
  }

  /**
   * Obtiene todas las tareas con paginación y búsqueda
   * @param params - Parámetros de paginación y búsqueda
   * @returns Lista paginada de tareas
   */
  async findAll(params: PaginationParams): Promise<PaginatedResult<Todo>> {
    let countQuery = 'SELECT COUNT(*) as total FROM todos'
    let dataQuery = 'SELECT * FROM todos'
    const queryParams: string[] = []

    if (params.search) {
      const searchCondition = ' WHERE title LIKE ? OR description LIKE ?'
      countQuery += searchCondition
      dataQuery += searchCondition
      const searchPattern = `%${params.search}%`
      queryParams.push(searchPattern, searchPattern)
    }

    dataQuery += ' ORDER BY created_at DESC LIMIT ? OFFSET ?'

    const countStmt = this.db.prepare(countQuery)
    const totalResult = countStmt.get(...queryParams) as { total: number }
    const total = totalResult.total

    const offset = (params.page - 1) * params.limit
    const dataStmt = this.db.prepare(dataQuery)
    const rows = dataStmt.all(...queryParams, params.limit, offset) as TodoRow[]

    const data = rows.map((row) => this.mapRowToTodo(row))
    const totalPages = Math.ceil(total / params.limit)

    return {
      data,
      total,
      page: params.page,
      limit: params.limit,
      totalPages,
    }
  }

  /**
   * Actualiza una tarea existente
   * @param todo - Tarea con los datos actualizados
   * @returns La tarea actualizada
   */
  async update(todo: Todo): Promise<Todo> {
    const stmt = this.db.prepare(`
      UPDATE todos 
      SET title = ?, description = ?, is_completed = ?, updated_at = ?
      WHERE id = ?
    `)

    stmt.run(
      todo.title,
      todo.description,
      todo.isCompleted ? 1 : 0,
      todo.updatedAt.toISOString(),
      todo.id,
    )

    return todo
  }

  /**
   * Elimina una tarea por su ID
   * @param id - ID de la tarea a eliminar
   * @returns true si se eliminó correctamente, false si no se encontró
   */
  async delete(id: string): Promise<boolean> {
    const stmt = this.db.prepare('DELETE FROM todos WHERE id = ?')
    const result = stmt.run(id)
    return result.changes > 0
  }

  /**
   * Convierte una fila de la base de datos a una entidad Todo
   * @param row - Fila de la base de datos
   * @returns Entidad Todo
   */
  private mapRowToTodo(row: TodoRow): Todo {
    return new Todo({
      id: row.id,
      title: row.title,
      description: row.description,
      isCompleted: row.is_completed === 1,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    })
  }
}
