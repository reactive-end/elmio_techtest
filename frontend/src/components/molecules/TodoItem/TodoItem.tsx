import { motion } from 'framer-motion'
import { Pencil, Trash2, Check, X } from 'lucide-react'
import { Button, Checkbox, Input } from '@/components/atoms'
import { cn } from '@/utils/cn'
import { useTodoItem } from './useTodoItem'
import type { Todo } from '@/types/todo.types'

export interface TodoItemProps {
  todo: Todo
}

export function TodoItem({ todo }: TodoItemProps) {
  const {
    isEditing,
    editTitle,
    editDescription,
    setEditTitle,
    setEditDescription,
    handleToggle,
    handleDelete,
    handleEdit,
    handleSave,
    handleCancel,
  } = useTodoItem(todo)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className={cn(
        'group p-4 rounded-xl border backdrop-blur-sm transition-all duration-200',
        'bg-white/70 border-slate-200 hover:shadow-lg hover:shadow-violet-500/5',
        'dark:bg-slate-800/70 dark:border-slate-700',
        todo.isCompleted && 'opacity-60'
      )}
    >
      {isEditing ? (
        <div className="space-y-3">
          <Input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Título de la tarea"
            autoFocus
          />
          <Input
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            placeholder="Descripción (opcional)"
          />
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" size="sm" onClick={handleCancel}>
              <X className="w-4 h-4 mr-1" />
              Cancelar
            </Button>
            <Button size="sm" onClick={handleSave}>
              <Check className="w-4 h-4 mr-1" />
              Guardar
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3">
          <div className="pt-0.5">
            <Checkbox
              checked={todo.isCompleted}
              onChange={handleToggle}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3
              className={cn(
                'font-medium text-slate-900 dark:text-slate-100 transition-all',
                todo.isCompleted && 'line-through text-slate-500'
              )}
            >
              {todo.title}
            </h3>
            {todo.description && (
              <p className={cn(
                'mt-1 text-sm text-slate-500 dark:text-slate-400',
                todo.isCompleted && 'line-through'
              )}>
                {todo.description}
              </p>
            )}
          </div>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEdit}
              className="p-2"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </motion.div>
  )
}
