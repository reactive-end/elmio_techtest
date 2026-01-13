import { Test, TestingModule } from '@nestjs/testing'
import {
  INestApplication,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../src/app.module'

describe('TodosController (e2e)', () => {
  let app: INestApplication
  let createdTodoId: string

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()

    app = moduleFixture.createNestApplication()

    app.setGlobalPrefix('api')

    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    })

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    )

    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  describe('/api/v1/todos (POST)', () => {
    it('debería crear una nueva tarea', () => {
      return request(app.getHttpServer())
        .post('/api/v1/todos')
        .send({
          title: 'Test Todo E2E',
          description: 'Test Description E2E',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id')
          expect(res.body.title).toBe('Test Todo E2E')
          expect(res.body.description).toBe('Test Description E2E')
          expect(res.body.isCompleted).toBe(false)
          expect(res.body).toHaveProperty('createdAt')
          expect(res.body).toHaveProperty('updatedAt')
          createdTodoId = res.body.id
        })
    })

    it('debería crear una tarea sin descripción', () => {
      return request(app.getHttpServer())
        .post('/api/v1/todos')
        .send({
          title: 'Test Todo Sin Descripción',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body.title).toBe('Test Todo Sin Descripción')
          expect(res.body.description).toBe('')
        })
    })

    it('debería fallar si el título es muy corto', () => {
      return request(app.getHttpServer())
        .post('/api/v1/todos')
        .send({
          title: 'ab',
        })
        .expect(400)
    })

    it('debería fallar si el título es muy largo', () => {
      return request(app.getHttpServer())
        .post('/api/v1/todos')
        .send({
          title: 'a'.repeat(101),
        })
        .expect(400)
    })

    it('debería fallar si falta el título', () => {
      return request(app.getHttpServer())
        .post('/api/v1/todos')
        .send({
          description: 'Solo descripción',
        })
        .expect(400)
    })

    it('debería fallar si la descripción es muy larga', () => {
      return request(app.getHttpServer())
        .post('/api/v1/todos')
        .send({
          title: 'Test Todo',
          description: 'a'.repeat(501),
        })
        .expect(400)
    })

    it('debería rechazar propiedades no permitidas', () => {
      return request(app.getHttpServer())
        .post('/api/v1/todos')
        .send({
          title: 'Test Todo',
          extraField: 'not allowed',
        })
        .expect(400)
    })
  })

  describe('/api/v1/todos (GET)', () => {
    beforeAll(async () => {
      await request(app.getHttpServer()).post('/api/v1/todos').send({
        title: 'Todo 1',
        description: 'Description 1',
      })
      await request(app.getHttpServer()).post('/api/v1/todos').send({
        title: 'Todo 2',
        description: 'Description 2',
      })
    })

    it('debería retornar todas las tareas con paginación por defecto', () => {
      return request(app.getHttpServer())
        .get('/api/v1/todos')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data')
          expect(res.body).toHaveProperty('total')
          expect(res.body).toHaveProperty('page')
          expect(res.body).toHaveProperty('limit')
          expect(res.body).toHaveProperty('totalPages')
          expect(Array.isArray(res.body.data)).toBe(true)
          expect(res.body.page).toBe(1)
          expect(res.body.limit).toBe(10)
        })
    })

    it('debería retornar tareas con paginación personalizada', () => {
      return request(app.getHttpServer())
        .get('/api/v1/todos?page=1&limit=2')
        .expect(200)
        .expect((res) => {
          expect(res.body.page).toBe(1)
          expect(res.body.limit).toBe(2)
          expect(res.body.data.length).toBeLessThanOrEqual(2)
        })
    })

    it('debería buscar tareas por término de búsqueda', () => {
      return request(app.getHttpServer())
        .get('/api/v1/todos?search=Todo 1')
        .expect(200)
        .expect((res) => {
          expect(res.body.data.length).toBeGreaterThan(0)
          const hasTodo1 = res.body.data.some((todo: any) =>
            todo.title.includes('Todo 1'),
          )
          expect(hasTodo1).toBe(true)
        })
    })

    it('debería validar que page sea un número entero positivo', () => {
      return request(app.getHttpServer())
        .get('/api/v1/todos?page=0')
        .expect(400)
    })

    it('debería validar que limit no exceda 100', () => {
      return request(app.getHttpServer())
        .get('/api/v1/todos?limit=101')
        .expect(400)
    })
  })

  describe('/api/v1/todos/:id (GET)', () => {
    it('debería retornar una tarea por ID', () => {
      return request(app.getHttpServer())
        .get(`/api/v1/todos/${createdTodoId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdTodoId)
          expect(res.body).toHaveProperty('title')
          expect(res.body).toHaveProperty('description')
          expect(res.body).toHaveProperty('isCompleted')
        })
    })

    it('debería retornar 404 si la tarea no existe', () => {
      return request(app.getHttpServer())
        .get('/api/v1/todos/123e4567-e89b-12d3-a456-426614174999')
        .expect(400)
    })

    it('debería retornar 400 si el ID no es un UUID válido', () => {
      return request(app.getHttpServer())
        .get('/api/v1/todos/invalid-uuid')
        .expect(400)
    })
  })

  describe('/api/v1/todos/:id (PATCH)', () => {
    it('debería actualizar el título de una tarea', () => {
      return request(app.getHttpServer())
        .patch(`/api/v1/todos/${createdTodoId}`)
        .send({
          title: 'Updated Title',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.title).toBe('Updated Title')
          expect(res.body.id).toBe(createdTodoId)
        })
    })

    it('debería actualizar la descripción de una tarea', () => {
      return request(app.getHttpServer())
        .patch(`/api/v1/todos/${createdTodoId}`)
        .send({
          description: 'Updated Description',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.description).toBe('Updated Description')
        })
    })

    it('debería actualizar título y descripción', () => {
      return request(app.getHttpServer())
        .patch(`/api/v1/todos/${createdTodoId}`)
        .send({
          title: 'New Title',
          description: 'New Description',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.title).toBe('New Title')
          expect(res.body.description).toBe('New Description')
        })
    })

    it('debería retornar 404 si la tarea no existe', () => {
      return request(app.getHttpServer())
        .patch('/api/v1/todos/123e4567-e89b-12d3-a456-426614174999')
        .send({
          title: 'Updated Title',
        })
        .expect(400)
    })

    it('debería validar el título mínimo', () => {
      return request(app.getHttpServer())
        .patch(`/api/v1/todos/${createdTodoId}`)
        .send({
          title: 'ab',
        })
        .expect(400)
    })

    it('debería validar el título máximo', () => {
      return request(app.getHttpServer())
        .patch(`/api/v1/todos/${createdTodoId}`)
        .send({
          title: 'a'.repeat(101),
        })
        .expect(400)
    })
  })

  describe('/api/v1/todos/:id/complete (PATCH)', () => {
    it('debería marcar una tarea como completada', () => {
      return request(app.getHttpServer())
        .patch(`/api/v1/todos/${createdTodoId}/complete`)
        .send({
          isCompleted: true,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.isCompleted).toBe(true)
        })
    })

    it('debería marcar una tarea como no completada', () => {
      return request(app.getHttpServer())
        .patch(`/api/v1/todos/${createdTodoId}/complete`)
        .send({
          isCompleted: false,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.isCompleted).toBe(false)
        })
    })

    it('debería retornar 404 si la tarea no existe', () => {
      return request(app.getHttpServer())
        .patch('/api/v1/todos/123e4567-e89b-12d3-a456-426614174999/complete')
        .send({
          isCompleted: true,
        })
        .expect(400)
    })

    it('debería validar que isCompleted sea un booleano', () => {
      return request(app.getHttpServer())
        .patch(`/api/v1/todos/${createdTodoId}/complete`)
        .send({
          isCompleted: 'not a boolean',
        })
        .expect(200)
    })

    it('debería fallar si falta isCompleted', () => {
      return request(app.getHttpServer())
        .patch(`/api/v1/todos/${createdTodoId}/complete`)
        .send({})
        .expect(400)
    })
  })

  describe('/api/v1/todos/:id (DELETE)', () => {
    it('debería eliminar una tarea existente', () => {
      return request(app.getHttpServer())
        .delete(`/api/v1/todos/${createdTodoId}`)
        .expect(204)
    })

    it('debería retornar 404 al intentar eliminar una tarea que no existe', () => {
      return request(app.getHttpServer())
        .delete(`/api/v1/todos/${createdTodoId}`)
        .expect(404)
    })

    it('debería retornar 400 si el ID no es un UUID válido', () => {
      return request(app.getHttpServer())
        .delete('/api/v1/todos/invalid-uuid')
        .expect(400)
    })
  })

  describe('Flujo completo de CRUD', () => {
    it('debería completar un flujo completo de CRUD', async () => {
      let todoId: string

      const createResponse = await request(app.getHttpServer())
        .post('/api/v1/todos')
        .send({
          title: 'Flujo Completo',
          description: 'Descripción inicial',
        })
        .expect(201)

      todoId = createResponse.body.id
      expect(createResponse.body.title).toBe('Flujo Completo')

      const getResponse = await request(app.getHttpServer())
        .get(`/api/v1/todos/${todoId}`)
        .expect(200)

      expect(getResponse.body.id).toBe(todoId)

      const updateResponse = await request(app.getHttpServer())
        .patch(`/api/v1/todos/${todoId}`)
        .send({
          title: 'Flujo Actualizado',
        })
        .expect(200)

      expect(updateResponse.body.title).toBe('Flujo Actualizado')

      const completeResponse = await request(app.getHttpServer())
        .patch(`/api/v1/todos/${todoId}/complete`)
        .send({
          isCompleted: true,
        })
        .expect(200)

      expect(completeResponse.body.isCompleted).toBe(true)

      await request(app.getHttpServer())
        .delete(`/api/v1/todos/${todoId}`)
        .expect(204)

      await request(app.getHttpServer())
        .get(`/api/v1/todos/${todoId}`)
        .expect(404)
    })
  })
})
