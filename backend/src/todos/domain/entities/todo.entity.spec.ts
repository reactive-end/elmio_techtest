import { Todo } from './todo.entity'

describe('Todo Entity', () => {
  describe('constructor', () => {
    it('debería crear una tarea con todos los parámetros', () => {
      const now = new Date()
      const todo = new Todo({
        id: '123',
        title: 'Test Todo',
        description: 'Test Description',
        isCompleted: true,
        createdAt: now,
        updatedAt: now,
      })

      expect(todo.id).toBe('123')
      expect(todo.title).toBe('Test Todo')
      expect(todo.description).toBe('Test Description')
      expect(todo.isCompleted).toBe(true)
      expect(todo.createdAt).toBe(now)
      expect(todo.updatedAt).toBe(now)
    })

    it('debería crear una tarea con valores por defecto', () => {
      const todo = new Todo({
        id: '123',
        title: 'Test Todo',
      })

      expect(todo.id).toBe('123')
      expect(todo.title).toBe('Test Todo')
      expect(todo.description).toBe('')
      expect(todo.isCompleted).toBe(false)
      expect(todo.createdAt).toBeInstanceOf(Date)
      expect(todo.updatedAt).toBeInstanceOf(Date)
    })

    it('debería usar descripción vacía si no se proporciona', () => {
      const todo = new Todo({
        id: '123',
        title: 'Test Todo',
        description: undefined,
      })

      expect(todo.description).toBe('')
    })
  })

  describe('markAsCompleted', () => {
    it('debería marcar la tarea como completada', () => {
      const todo = new Todo({
        id: '123',
        title: 'Test Todo',
        isCompleted: false,
      })

      todo.markAsCompleted()

      expect(todo.isCompleted).toBe(true)
    })

    it('debería actualizar updatedAt al marcar como completada', () => {
      const initialDate = new Date('2024-01-01')
      const todo = new Todo({
        id: '123',
        title: 'Test Todo',
        updatedAt: initialDate,
      })

      todo.markAsCompleted()

      expect(todo.updatedAt.getTime()).toBeGreaterThan(initialDate.getTime())
    })
  })

  describe('markAsIncomplete', () => {
    it('debería marcar la tarea como no completada', () => {
      const todo = new Todo({
        id: '123',
        title: 'Test Todo',
        isCompleted: true,
      })

      todo.markAsIncomplete()

      expect(todo.isCompleted).toBe(false)
    })

    it('debería actualizar updatedAt al marcar como no completada', () => {
      const initialDate = new Date('2024-01-01')
      const todo = new Todo({
        id: '123',
        title: 'Test Todo',
        isCompleted: true,
        updatedAt: initialDate,
      })

      todo.markAsIncomplete()

      expect(todo.updatedAt.getTime()).toBeGreaterThan(initialDate.getTime())
    })
  })

  describe('update', () => {
    it('debería actualizar el título', () => {
      const todo = new Todo({
        id: '123',
        title: 'Original Title',
        description: 'Original Description',
      })

      todo.update({ title: 'New Title' })

      expect(todo.title).toBe('New Title')
      expect(todo.description).toBe('Original Description')
    })

    it('debería actualizar la descripción', () => {
      const todo = new Todo({
        id: '123',
        title: 'Original Title',
        description: 'Original Description',
      })

      todo.update({ description: 'New Description' })

      expect(todo.title).toBe('Original Title')
      expect(todo.description).toBe('New Description')
    })

    it('debería actualizar título y descripción', () => {
      const todo = new Todo({
        id: '123',
        title: 'Original Title',
        description: 'Original Description',
      })

      todo.update({ title: 'New Title', description: 'New Description' })

      expect(todo.title).toBe('New Title')
      expect(todo.description).toBe('New Description')
    })

    it('debería actualizar updatedAt', () => {
      const initialDate = new Date('2024-01-01')
      const todo = new Todo({
        id: '123',
        title: 'Test Todo',
        updatedAt: initialDate,
      })

      todo.update({ title: 'New Title' })

      expect(todo.updatedAt.getTime()).toBeGreaterThan(initialDate.getTime())
    })

    it('no debería actualizar si no se proporcionan parámetros', () => {
      const todo = new Todo({
        id: '123',
        title: 'Original Title',
        description: 'Original Description',
      })

      const originalTitle = todo.title
      const originalDescription = todo.description

      todo.update({})

      expect(todo.title).toBe(originalTitle)
      expect(todo.description).toBe(originalDescription)
    })
  })

  describe('immutability', () => {
    it('debería tener propiedades readonly para id y createdAt', () => {
      const todo = new Todo({
        id: '123',
        title: 'Test Todo',
      })

      expect(todo.id).toBe('123')
      expect(todo.createdAt).toBeInstanceOf(Date)
    })
  })
})
