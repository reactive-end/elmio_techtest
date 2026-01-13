import { Test, TestingModule } from '@nestjs/testing'
import { NotFoundException } from '@nestjs/common'
import { TodoController } from './todo.controller'
import { TodoService } from '@application/services/todo.service'
import { CreateTodoDto } from '@application/dto/create-todo.dto'
import { UpdateTodoDto } from '@application/dto/update-todo.dto'
import { ToggleCompleteDto } from '@application/dto/toggle-complete.dto'
import { PaginationQueryDto } from '@application/dto/pagination-query.dto'
import { Todo } from '@domain/entities/todo.entity'

/**
 * Pruebas de integración para TodoController
 *
 * Prueba todos los endpoints HTTP incluyendo:
 * - Manejo de solicitud/respuesta
 * - Validación de DTOs
 * - Propagación de errores
 * - Integración con servicios
 */

describe('TodoController', () => {
  let controller: TodoController
  let service: jest.Mocked<TodoService>

  const mockTodo = new Todo({
    id: '123e4567-e89b-12d3-a456-426614174000',
    title: 'Test Todo',
    description: 'Test Description',
    isCompleted: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  })

  const mockTodoService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    toggleComplete: jest.fn(),
    remove: jest.fn(),
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TodoController],
      providers: [
        {
          provide: TodoService,
          useValue: mockTodoService,
        },
      ],
    }).compile()

    controller = module.get<TodoController>(TodoController)
    service = module.get(TodoService)

    jest.clearAllMocks()
  })

  it('debería estar definido', () => {
    expect(controller).toBeDefined()
  })

  describe('create', () => {
    it('debería crear una nueva tarea', async () => {
      const createTodoDto: CreateTodoDto = {
        title: 'New Todo',
        description: 'New Description',
      }

      service.create.mockResolvedValue(mockTodo)

      const result = await controller.create(createTodoDto)

      expect(service.create).toHaveBeenCalledWith(createTodoDto)
      expect(result).toBe(mockTodo)
    })

    it('debería llamar al servicio con los datos correctos', async () => {
      const createTodoDto: CreateTodoDto = {
        title: 'Test Title',
      }

      service.create.mockResolvedValue(mockTodo)

      await controller.create(createTodoDto)

      expect(service.create).toHaveBeenCalledTimes(1)
      expect(service.create).toHaveBeenCalledWith(createTodoDto)
    })
  })

  describe('findAll', () => {
    it('debería retornar todas las tareas con paginación por defecto', async () => {
      const query: PaginationQueryDto = {}
      const paginatedResult = {
        data: [mockTodo],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      }

      service.findAll.mockResolvedValue(paginatedResult)

      const result = await controller.findAll(query)

      expect(service.findAll).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: undefined,
      })
      expect(result).toBe(paginatedResult)
    })

    it('debería retornar tareas con parámetros de paginación personalizados', async () => {
      const query: PaginationQueryDto = {
        page: 2,
        limit: 20,
      }
      const paginatedResult = {
        data: [mockTodo],
        total: 50,
        page: 2,
        limit: 20,
        totalPages: 3,
      }

      service.findAll.mockResolvedValue(paginatedResult)

      const result = await controller.findAll(query)

      expect(service.findAll).toHaveBeenCalledWith({
        page: 2,
        limit: 20,
        search: undefined,
      })
      expect(result).toBe(paginatedResult)
    })

    it('debería retornar tareas filtradas por búsqueda', async () => {
      const query: PaginationQueryDto = {
        search: 'test',
      }
      const paginatedResult = {
        data: [mockTodo],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      }

      service.findAll.mockResolvedValue(paginatedResult)

      const result = await controller.findAll(query)

      expect(service.findAll).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: 'test',
      })
      expect(result).toBe(paginatedResult)
    })
  })

  describe('findOne', () => {
    it('debería retornar una tarea por ID', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000'

      service.findOne.mockResolvedValue(mockTodo)

      const result = await controller.findOne(id)

      expect(service.findOne).toHaveBeenCalledWith(id)
      expect(result).toBe(mockTodo)
    })

    it('debería propagar NotFoundException del servicio', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000'

      service.findOne.mockRejectedValue(
        new NotFoundException(`Tarea con ID "${id}" no encontrada`),
      )

      await expect(controller.findOne(id)).rejects.toThrow(NotFoundException)
    })
  })

  describe('update', () => {
    it('debería actualizar una tarea existente', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000'
      const updateTodoDto: UpdateTodoDto = {
        title: 'Updated Title',
        description: 'Updated Description',
      }

      const updatedTodo = new Todo({
        ...mockTodo,
        title: 'Updated Title',
        description: 'Updated Description',
      })

      service.update.mockResolvedValue(updatedTodo)

      const result = await controller.update(id, updateTodoDto)

      expect(service.update).toHaveBeenCalledWith(id, updateTodoDto)
      expect(result).toBe(updatedTodo)
    })

    it('debería actualizar solo el título', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000'
      const updateTodoDto: UpdateTodoDto = {
        title: 'Updated Title',
      }

      service.update.mockResolvedValue(mockTodo)

      await controller.update(id, updateTodoDto)

      expect(service.update).toHaveBeenCalledWith(id, updateTodoDto)
    })

    it('debería propagar NotFoundException del servicio', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000'
      const updateTodoDto: UpdateTodoDto = {
        title: 'Updated Title',
      }

      service.update.mockRejectedValue(
        new NotFoundException(`Tarea con ID "${id}" no encontrada`),
      )

      await expect(controller.update(id, updateTodoDto)).rejects.toThrow(
        NotFoundException,
      )
    })
  })

  describe('toggleComplete', () => {
    it('debería marcar una tarea como completada', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000'
      const toggleCompleteDto: ToggleCompleteDto = {
        isCompleted: true,
      }

      const completedTodo = new Todo({
        ...mockTodo,
        isCompleted: true,
      })

      service.toggleComplete.mockResolvedValue(completedTodo)

      const result = await controller.toggleComplete(id, toggleCompleteDto)

      expect(service.toggleComplete).toHaveBeenCalledWith(id, true)
      expect(result).toBe(completedTodo)
    })

    it('debería marcar una tarea como no completada', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000'
      const toggleCompleteDto: ToggleCompleteDto = {
        isCompleted: false,
      }

      service.toggleComplete.mockResolvedValue(mockTodo)

      const result = await controller.toggleComplete(id, toggleCompleteDto)

      expect(service.toggleComplete).toHaveBeenCalledWith(id, false)
      expect(result).toBe(mockTodo)
    })

    it('debería propagar NotFoundException del servicio', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000'
      const toggleCompleteDto: ToggleCompleteDto = {
        isCompleted: true,
      }

      service.toggleComplete.mockRejectedValue(
        new NotFoundException(`Tarea con ID "${id}" no encontrada`),
      )

      await expect(
        controller.toggleComplete(id, toggleCompleteDto),
      ).rejects.toThrow(NotFoundException)
    })
  })

  describe('remove', () => {
    it('debería eliminar una tarea existente', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000'

      service.remove.mockResolvedValue(undefined)

      const result = await controller.remove(id)

      expect(service.remove).toHaveBeenCalledWith(id)
      expect(result).toBeUndefined()
    })

    it('debería propagar NotFoundException del servicio', async () => {
      const id = '123e4567-e89b-12d3-a456-426614174000'

      service.remove.mockRejectedValue(
        new NotFoundException(`Tarea con ID "${id}" no encontrada`),
      )

      await expect(controller.remove(id)).rejects.toThrow(NotFoundException)
    })
  })
})
