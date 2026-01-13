import { z } from 'zod'

export const TodoSchema = z.object({
  id: z.uuid(),
  title: z.string().min(1),
  description: z.string().optional(),
  isCompleted: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const CreateTodoSchema = z.object({
  title: z.string().min(3, 'El título debe tener al menos 3 caracteres').max(100, 'El título no puede exceder 100 caracteres'),
  description: z.string().max(500, 'La descripción no puede exceder 500 caracteres').optional(),
})

export const UpdateTodoSchema = z.object({
  title: z.string().min(3, 'El título debe tener al menos 3 caracteres').max(100, 'El título no puede exceder 100 caracteres').optional(),
  description: z.string().max(500, 'La descripción no puede exceder 500 caracteres').optional(),
})

export const PaginatedResponseSchema = z.object({
  data: z.array(TodoSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
})

export type Todo = z.infer<typeof TodoSchema>
export type CreateTodoDto = z.infer<typeof CreateTodoSchema>
export type UpdateTodoDto = z.infer<typeof UpdateTodoSchema>
export type PaginatedResponse = z.infer<typeof PaginatedResponseSchema>

export interface PaginationParams {
  page?: number
  limit?: number
  search?: string
}
