import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator'

/**
 * DTO para la actualización de tareas
 */
export class UpdateTodoDto {
  /**
   * Título de la tarea (opcional)
   */
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'El título debe tener al menos 3 caracteres' })
  @MaxLength(100, { message: 'El título no puede exceder 100 caracteres' })
  title?: string

  /**
   * Descripción de la tarea (opcional)
   */
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'La descripción no puede exceder 500 caracteres' })
  description?: string
}
