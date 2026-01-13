import { Test, TestingModule } from '@nestjs/testing'
import { SqliteTodoRepository } from './sqlite-todo.repository'
import { Todo } from '@domain/entities/todo.entity'
import Database from 'better-sqlite3'

jest.mock('better-sqlite3')

/**
 * Pruebas unitarias para SqliteTodoRepository
 *
 * Prueba operaciones de base de datos incluyendo:
 * - Inicialización de base de datos
 * - Operaciones CRUD con SQLite
 * - Mapeo y conversión de datos
 * - Manejo de errores
 * - Funcionalidad de paginación y búsqueda
 */

describe('SqliteTodoRepository', () => {
  let repository: SqliteTodoRepository
  let mockDb: jest.Mocked<Database.Database>

  beforeEach(async () => {
    jest.clearAllMocks()

    mockDb = {
      exec: jest.fn(),
      prepare: jest.fn(),
      close: jest.fn(),
    } as unknown as jest.Mocked<Database.Database>
    ;(Database as unknown as jest.Mock).mockReturnValue(mockDb)

    const module: TestingModule = await Test.createTestingModule({
      providers: [SqliteTodoRepository],
    }).compile()

    repository = module.get<SqliteTodoRepository>(SqliteTodoRepository)
    repository.onModuleInit()
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('onModuleInit', () => {
    it('debería inicializar la base de datos y crear la tabla', () => {
      repository.onModuleInit()

      expect(Database).toHaveBeenCalledWith('todos.db')
      expect(mockDb.exec).toHaveBeenCalledWith(
        expect.stringContaining('CREATE TABLE IF NOT EXISTS todos'),
      )
    })
  })

  describe('create', () => {
    it('debería crear una nueva tarea en la base de datos', async () => {
      const todo = new Todo({
        id: '123',
        title: 'Test Todo',
        description: 'Test Description',
        isCompleted: false,
      })

      const mockStmt = {
        run: jest.fn(),
      }

      mockDb.prepare.mockReturnValue(mockStmt as unknown as Database.Statement)

      const result = await repository.create(todo)

      expect(mockDb.prepare).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO todos'),
      )
      expect(mockStmt.run).toHaveBeenCalledWith(
        todo.id,
        todo.title,
        todo.description,
        0,
        todo.createdAt.toISOString(),
        todo.updatedAt.toISOString(),
      )
      expect(result).toBe(todo)
    })

    it('debería crear una tarea completada', async () => {
      const todo = new Todo({
        id: '123',
        title: 'Test Todo',
        isCompleted: true,
      })

      const mockStmt = {
        run: jest.fn(),
      }

      mockDb.prepare.mockReturnValue(mockStmt as unknown as Database.Statement)

      await repository.create(todo)

      expect(mockStmt.run).toHaveBeenCalledWith(
        todo.id,
        todo.title,
        todo.description,
        1,
        todo.createdAt.toISOString(),
        todo.updatedAt.toISOString(),
      )
    })
  })

  describe('findById', () => {
    it('debería retornar una tarea por ID', async () => {
      const mockRow = {
        id: '123',
        title: 'Test Todo',
        description: 'Test Description',
        is_completed: 0,
        created_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
      }

      const mockStmt = {
        get: jest.fn().mockReturnValue(mockRow),
      }

      mockDb.prepare.mockReturnValue(mockStmt as unknown as Database.Statement)

      const result = await repository.findById('123')

      expect(mockDb.prepare).toHaveBeenCalledWith(
        'SELECT * FROM todos WHERE id = ?',
      )
      expect(mockStmt.get).toHaveBeenCalledWith('123')
      expect(result).toBeInstanceOf(Todo)
      expect(result?.id).toBe('123')
      expect(result?.title).toBe('Test Todo')
      expect(result?.isCompleted).toBe(false)
    })

    it('debería retornar null si la tarea no existe', async () => {
      const mockStmt = {
        get: jest.fn().mockReturnValue(undefined),
      }

      mockDb.prepare.mockReturnValue(mockStmt as unknown as Database.Statement)

      const result = await repository.findById('999')

      expect(result).toBeNull()
    })

    it('debería convertir is_completed correctamente', async () => {
      const mockRow = {
        id: '123',
        title: 'Test Todo',
        description: 'Test Description',
        is_completed: 1,
        created_at: '2024-01-01T00:00:00.000Z',
        updated_at: '2024-01-01T00:00:00.000Z',
      }

      const mockStmt = {
        get: jest.fn().mockReturnValue(mockRow),
      }

      mockDb.prepare.mockReturnValue(mockStmt as unknown as Database.Statement)

      const result = await repository.findById('123')

      expect(result?.isCompleted).toBe(true)
    })
  })

  describe('findAll', () => {
    it('debería retornar todas las tareas paginadas', async () => {
      const mockRows = [
        {
          id: '123',
          title: 'Test Todo 1',
          description: 'Description 1',
          is_completed: 0,
          created_at: '2024-01-01T00:00:00.000Z',
          updated_at: '2024-01-01T00:00:00.000Z',
        },
        {
          id: '456',
          title: 'Test Todo 2',
          description: 'Description 2',
          is_completed: 1,
          created_at: '2024-01-02T00:00:00.000Z',
          updated_at: '2024-01-02T00:00:00.000Z',
        },
      ]

      const mockCountStmt = {
        get: jest.fn().mockReturnValue({ total: 2 }),
      }

      const mockDataStmt = {
        all: jest.fn().mockReturnValue(mockRows),
      }

      mockDb.prepare
        .mockReturnValueOnce(mockCountStmt as unknown as Database.Statement)
        .mockReturnValueOnce(mockDataStmt as unknown as Database.Statement)

      const result = await repository.findAll({ page: 1, limit: 10 })

      expect(result.data).toHaveLength(2)
      expect(result.total).toBe(2)
      expect(result.page).toBe(1)
      expect(result.limit).toBe(10)
      expect(result.totalPages).toBe(1)
      expect(mockDataStmt.all).toHaveBeenCalledWith(10, 0)
    })

    it('debería calcular el offset correctamente', async () => {
      const mockCountStmt = {
        get: jest.fn().mockReturnValue({ total: 50 }),
      }

      const mockDataStmt = {
        all: jest.fn().mockReturnValue([]),
      }

      mockDb.prepare
        .mockReturnValueOnce(mockCountStmt as unknown as Database.Statement)
        .mockReturnValueOnce(mockDataStmt as unknown as Database.Statement)

      await repository.findAll({ page: 3, limit: 10 })

      expect(mockDataStmt.all).toHaveBeenCalledWith(10, 20)
    })

    it('debería filtrar por búsqueda', async () => {
      const mockCountStmt = {
        get: jest.fn().mockReturnValue({ total: 1 }),
      }

      const mockDataStmt = {
        all: jest.fn().mockReturnValue([]),
      }

      mockDb.prepare
        .mockReturnValueOnce(mockCountStmt as unknown as Database.Statement)
        .mockReturnValueOnce(mockDataStmt as unknown as Database.Statement)

      await repository.findAll({ page: 1, limit: 10, search: 'test' })

      expect(mockDb.prepare).toHaveBeenCalledWith(
        expect.stringContaining('WHERE title LIKE ? OR description LIKE ?'),
      )
      expect(mockDataStmt.all).toHaveBeenCalledWith('%test%', '%test%', 10, 0)
    })

    it('debería calcular totalPages correctamente', async () => {
      const mockCountStmt = {
        get: jest.fn().mockReturnValue({ total: 25 }),
      }

      const mockDataStmt = {
        all: jest.fn().mockReturnValue([]),
      }

      mockDb.prepare
        .mockReturnValueOnce(mockCountStmt as unknown as Database.Statement)
        .mockReturnValueOnce(mockDataStmt as unknown as Database.Statement)

      const result = await repository.findAll({ page: 1, limit: 10 })

      expect(result.totalPages).toBe(3)
    })
  })

  describe('update', () => {
    it('debería actualizar una tarea existente', async () => {
      const todo = new Todo({
        id: '123',
        title: 'Updated Title',
        description: 'Updated Description',
        isCompleted: true,
      })

      const mockStmt = {
        run: jest.fn(),
      }

      mockDb.prepare.mockReturnValue(mockStmt as unknown as Database.Statement)

      const result = await repository.update(todo)

      expect(mockDb.prepare).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE todos'),
      )
      expect(mockStmt.run).toHaveBeenCalledWith(
        todo.title,
        todo.description,
        1,
        todo.updatedAt.toISOString(),
        todo.id,
      )
      expect(result).toBe(todo)
    })

    it('debería actualizar el estado de completado a false', async () => {
      const todo = new Todo({
        id: '123',
        title: 'Test Todo',
        isCompleted: false,
      })

      const mockStmt = {
        run: jest.fn(),
      }

      mockDb.prepare.mockReturnValue(mockStmt as unknown as Database.Statement)

      await repository.update(todo)

      expect(mockStmt.run).toHaveBeenCalledWith(
        todo.title,
        todo.description,
        0,
        todo.updatedAt.toISOString(),
        todo.id,
      )
    })
  })

  describe('delete', () => {
    it('debería eliminar una tarea y retornar true', async () => {
      const mockStmt = {
        run: jest.fn().mockReturnValue({ changes: 1 }),
      }

      mockDb.prepare.mockReturnValue(mockStmt as unknown as Database.Statement)

      const result = await repository.delete('123')

      expect(mockDb.prepare).toHaveBeenCalledWith(
        'DELETE FROM todos WHERE id = ?',
      )
      expect(mockStmt.run).toHaveBeenCalledWith('123')
      expect(result).toBe(true)
    })

    it('debería retornar false si no se eliminó ninguna tarea', async () => {
      const mockStmt = {
        run: jest.fn().mockReturnValue({ changes: 0 }),
      }

      mockDb.prepare.mockReturnValue(mockStmt as unknown as Database.Statement)

      const result = await repository.delete('999')

      expect(result).toBe(false)
    })
  })
})
