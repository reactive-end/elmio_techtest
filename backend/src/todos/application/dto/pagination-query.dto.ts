import { Type } from 'class-transformer'
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator'

/**
 * DTO para parámetros de paginación y búsqueda
 */
export class PaginationQueryDto {
  /**
   * Número de página (por defecto: 1)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La página debe ser un número entero' })
  @Min(1, { message: 'La página debe ser al menos 1' })
  page?: number = 1

  /**
   * Límite de resultados por página (por defecto: 10)
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El límite debe ser un número entero' })
  @Min(1, { message: 'El límite debe ser al menos 1' })
  @Max(100, { message: 'El límite no puede exceder 100' })
  limit?: number = 10

  /**
   * Término de búsqueda para título o descripción
   */
  @IsOptional()
  @IsString()
  search?: string
}
