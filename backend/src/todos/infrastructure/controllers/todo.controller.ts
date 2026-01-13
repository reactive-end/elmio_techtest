import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common'
import { TodoService } from '@application/services/todo.service'
import { CreateTodoDto } from '@application/dto/create-todo.dto'
import { UpdateTodoDto } from '@application/dto/update-todo.dto'
import { ToggleCompleteDto } from '@application/dto/toggle-complete.dto'
import { PaginationQueryDto } from '@application/dto/pagination-query.dto'

/**
 * Controlador para manejar las operaciones HTTP de tareas
 */
@Controller({
  path: 'todos',
  version: '1',
})
export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  /**
   * Crea una nueva tarea
   * @param createTodoDto - Datos para crear la tarea
   * @returns La tarea creada con código 201
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createTodoDto: CreateTodoDto) {
    return this.todoService.create(createTodoDto)
  }

  /**
   * Obtiene todas las tareas con paginación y búsqueda
   * @param query - Parámetros de paginación y búsqueda
   * @returns Lista paginada de tareas
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  findAll(@Query() query: PaginationQueryDto) {
    return this.todoService.findAll({
      page: query.page ?? 1,
      limit: query.limit ?? 10,
      search: query.search,
    })
  }

  /**
   * Busca una tarea por su ID
   * @param id - UUID v4 de la tarea
   * @returns La tarea encontrada
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.todoService.findOne(id)
  }

  /**
   * Actualiza una tarea existente
   * @param id - UUID v4 de la tarea
   * @param updateTodoDto - Datos a actualizar
   * @returns La tarea actualizada
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() updateTodoDto: UpdateTodoDto,
  ) {
    return this.todoService.update(id, updateTodoDto)
  }

  /**
   * Cambia el estado de completado de una tarea
   * @param id - UUID v4 de la tarea
   * @param toggleCompleteDto - Datos del nuevo estado
   * @returns La tarea actualizada
   */
  @Patch(':id/complete')
  @HttpCode(HttpStatus.OK)
  toggleComplete(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() toggleCompleteDto: ToggleCompleteDto,
  ) {
    return this.todoService.toggleComplete(id, toggleCompleteDto.isCompleted)
  }

  /**
   * Elimina una tarea
   * @param id - UUID v4 de la tarea
   * @returns Respuesta vacía con código 204
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.todoService.remove(id)
  }
}
