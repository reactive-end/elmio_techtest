import { Module } from '@nestjs/common'
import { TodoController } from '@infrastructure/controllers/todo.controller'
import { TodoService } from '@application/services/todo.service'
import { SqliteTodoRepository } from '@infrastructure/repositories/sqlite-todo.repository'
import { TODO_REPOSITORY } from '@domain/ports/todo.repository.port'

@Module({
  controllers: [TodoController],
  providers: [
    TodoService,
    {
      provide: TODO_REPOSITORY,
      useClass: SqliteTodoRepository,
    },
  ],
  exports: [TodoService],
})
export class TodosModule {}
