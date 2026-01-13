import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, ListTodo } from 'lucide-react'
import { Button, Spinner } from '@/components/atoms'
import { TodoItem } from '@/components/molecules'
import { useTodoList } from './useTodoList'

export function TodoList() {
  const {
    todos,
    total,
    page,
    totalPages,
    isLoading,
    error,
    handlePageChange,
    clearError,
  } = useTodoList()

  if (isLoading && todos.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <Spinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-4 rounded-xl bg-red-50 border border-red-200 dark:bg-red-900/20 dark:border-red-800"
      >
        <p className="text-red-600 dark:text-red-400">{error}</p>
        <Button variant="ghost" size="sm" onClick={clearError} className="mt-2">
          Cerrar
        </Button>
      </motion.div>
    )
  }

  if (todos.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center py-12 text-center"
      >
        <div className="w-16 h-16 rounded-full bg-linear-to-r from-violet-100 to-indigo-100 dark:from-violet-900/30 dark:to-indigo-900/30 flex items-center justify-center mb-4">
          <ListTodo className="w-8 h-8 text-violet-600 dark:text-violet-400" />
        </div>
        <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100">
          No hay tareas
        </h3>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Crea una nueva tarea para comenzar
        </p>
      </motion.div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>{total} tarea{total !== 1 ? 's' : ''} encontrada{total !== 1 ? 's' : ''}</span>
      </div>

      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} />
          ))}
        </AnimatePresence>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handlePageChange(page - 1)}
            disabled={page <= 1}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-slate-600 dark:text-slate-400 px-3">
            Página {page} de {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handlePageChange(page + 1)}
            disabled={page >= totalPages}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
