import { IsBoolean, IsNotEmpty } from 'class-validator'

/**
 * DTO para cambiar el estado de completado de una tarea
 */
export class ToggleCompleteDto {
  /**
   * Estado de completado de la tarea
   */
  @IsBoolean({ message: 'El campo isCompleted debe ser un booleano' })
  @IsNotEmpty({ message: 'El campo isCompleted es requerido' })
  isCompleted: boolean
}
