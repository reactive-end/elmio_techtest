import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { TodoService } from './todo.service'
import { TODO_REPOSITORY } from '@domain/ports/todo.repository.port'
import type { TodoRepositoryPort } from '@domain/ports/todo.repository.port'
import { Todo } from '@domain/entities/todo.entity'
import { CreateTodoDto } from '@application/dto/create-todo.dto'
import { UpdateTodoDto } from '@application/dto/update-todo.dto'

/**
 * Pruebas unitarias para TodoService
 *
 * Prueba todos los métodos de lógica de negocio incluyendo:
 * - Operaciones CRUD
 * - Manejo de errores
 * - Validación
 * - Integración con repositorios
 */

describe('TodoService', () => {
  let service: TodoService
  let repository: jest.Mocked<TodoRepositoryPort>

  const mockTodo = new Todo({
    id: '123e4567-e89b-12d3-a456-426614174000',
    title: 'Test Todo',
    description: 'Test Description',
    isCompleted: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  })

  const mockRepository: jest.Mocked<TodoRepositoryPort> = {
    create: jest.fn(),
    findById: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TodoService,
        {
          provide: TODO_REPOSITORY,
          useValue: mockRepository,
        },
      ],
    }).compile()

    service = module.get<TodoService>(TodoService)
    repository = module.get(TODO_REPOSITORY)

    jest.clearAllMocks()
  })

  it('debería estar definido', () => {
    expect(service).toBeDefined()
  })

  describe('create', () => {
    it('debería crear una nueva tarea', async () => {
      const createTodoDto: CreateTodoDto = {
        title: 'New Todo',
        description: 'New Description',
      }

      repository.create.mockResolvedValue(mockTodo)

      const result = await service.create(createTodoDto)

      expect(repository.create).toHaveBeenCalledTimes(1)
      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: createTodoDto.title,
          description: createTodoDto.description,
          isCompleted: false,
        }),
      )
      expect(result).toBe(mockTodo)
    })

    it('debería crear una tarea sin descripción', async () => {
      const createTodoDto: CreateTodoDto = {
        title: 'New Todo',
      }

      repository.create.mockResolvedValue(mockTodo)

      await service.create(createTodoDto)

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: createTodoDto.title,
        }),
      )
    })

    it('debería generar un UUID para la nueva tarea', async () => {
      const createTodoDto: CreateTodoDto = {
        title: 'New Todo',
      }

      repository.create.mockResolvedValue(mockTodo)

      await service.create(createTodoDto)

      const createdTodo = repository.create.mock.calls[0][0]
      expect(createdTodo.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      )
    })
  })

  describe('findAll', () => {
    it('debería retornar todas las tareas paginadas', async () => {
      const paginatedResult = {
        data: [mockTodo],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      }

      repository.findAll.mockResolvedValue(paginatedResult)

      const result = await service.findAll({ page: 1, limit: 10 })

      expect(repository.findAll).toHaveBeenCalledWith({ page: 1, limit: 10 })
      expect(result).toBe(paginatedResult)
    })

    it('debería retornar tareas filtradas por búsqueda', async () => {
      const paginatedResult = {
        data: [mockTodo],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      }

      repository.findAll.mockResolvedValue(paginatedResult)

      const result = await service.findAll({
        page: 1,
        limit: 10,
        search: 'test',
      })

      expect(repository.findAll).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: 'test',
      })
      expect(result).toBe(paginatedResult)
    })
  })

  describe('findOne', () => {
    it('debería retornar una tarea por ID', async () => {
      repository.findById.mockResolvedValue(mockTodo)

      const result = await service.findOne(
        '123e4567-e89b-12d3-a456-426614174000',
      )

      expect(repository.findById).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174000',
      )
      expect(result).toBe(mockTodo)
    })

    it('debería lanzar NotFoundException si la tarea no existe', async () => {
      repository.findById.mockResolvedValue(null)

      await expect(
        service.findOne('123e4567-e89b-12d3-a456-426614174000'),
      ).rejects.toThrow(NotFoundException)

      await expect(
        service.findOne('123e4567-e89b-12d3-a456-426614174000'),
      ).rejects.toThrow(
        'Tarea con ID "123e4567-e89b-12d3-a456-426614174000" no encontrada',
      )
    })
  })

  describe('update', () => {
    it('debería actualizar una tarea existente', async () => {
      const updateTodoDto: UpdateTodoDto = {
        title: 'Updated Title',
        description: 'Updated Description',
      }

      repository.findById.mockResolvedValue(mockTodo)
      repository.update.mockResolvedValue(mockTodo)

      const result = await service.update(
        '123e4567-e89b-12d3-a456-426614174000',
        updateTodoDto,
      )

      expect(repository.findById).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174000',
      )
      expect(repository.update).toHaveBeenCalledWith(mockTodo)
      expect(result).toBe(mockTodo)
    })

    it('debería actualizar solo el título', async () => {
      const updateTodoDto: UpdateTodoDto = {
        title: 'Updated Title',
      }

      repository.findById.mockResolvedValue(mockTodo)
      repository.update.mockResolvedValue(mockTodo)

      await service.update(
        '123e4567-e89b-12d3-a456-426614174000',
        updateTodoDto,
      )

      expect(repository.update).toHaveBeenCalled()
    })

    it('debería lanzar NotFoundException si la tarea no existe', async () => {
      const updateTodoDto: UpdateTodoDto = {
        title: 'Updated Title',
      }

      repository.findById.mockResolvedValue(null)

      await expect(
        service.update('123e4567-e89b-12d3-a456-426614174000', updateTodoDto),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('toggleComplete', () => {
    it('debería marcar una tarea como completada', async () => {
      const incompleteTodo = new Todo({
        id: '123e4567-e89b-12d3-a456-426614174000',
        title: 'Test Todo',
        isCompleted: false,
      })

      repository.findById.mockResolvedValue(incompleteTodo)
      repository.update.mockResolvedValue(incompleteTodo)

      await service.toggleComplete('123e4567-e89b-12d3-a456-426614174000', true)

      expect(incompleteTodo.isCompleted).toBe(true)
      expect(repository.update).toHaveBeenCalledWith(incompleteTodo)
    })

    it('debería marcar una tarea como no completada', async () => {
      const completedTodo = new Todo({
        id: '123e4567-e89b-12d3-a456-426614174000',
        title: 'Test Todo',
        isCompleted: true,
      })

      repository.findById.mockResolvedValue(completedTodo)
      repository.update.mockResolvedValue(completedTodo)

      await service.toggleComplete(
        '123e4567-e89b-12d3-a456-426614174000',
        false,
      )

      expect(completedTodo.isCompleted).toBe(false)
      expect(repository.update).toHaveBeenCalledWith(completedTodo)
    })

    it('debería lanzar NotFoundException si la tarea no existe', async () => {
      repository.findById.mockResolvedValue(null)

      await expect(
        service.toggleComplete('123e4567-e89b-12d3-a456-426614174000', true),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('remove', () => {
    it('debería eliminar una tarea existente', async () => {
      repository.findById.mockResolvedValue(mockTodo)
      repository.delete.mockResolvedValue(true)

      await service.remove('123e4567-e89b-12d3-a456-426614174000')

      expect(repository.findById).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174000',
      )
      expect(repository.delete).toHaveBeenCalledWith(
        '123e4567-e89b-12d3-a456-426614174000',
      )
    })

    it('debería lanzar NotFoundException si la tarea no existe', async () => {
      repository.findById.mockResolvedValue(null)

      await expect(
        service.remove('123e4567-e89b-12d3-a456-426614174000'),
      ).rejects.toThrow(NotFoundException)

      expect(repository.delete).not.toHaveBeenCalled()
    })
  })
})
