import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { Button, Input } from '@/components/atoms'
import { useTodoForm } from './useTodoForm'

export function TodoForm() {
  const {
    title,
    description,
    errors,
    isSubmitting,
    setTitle,
    setDescription,
    handleSubmit,
  } = useTodoForm()

  return (
    <motion.form
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="p-6 rounded-2xl bg-white/80 backdrop-blur-sm border border-slate-200 shadow-xl shadow-slate-200/50 dark:bg-slate-800/80 dark:border-slate-700 dark:shadow-slate-900/50"
    >
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
        Nueva Tarea
      </h2>
      <div className="space-y-4">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="¿Qué necesitas hacer?"
          error={errors.title}
        />
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descripción (opcional)"
          error={errors.description}
        />
        <Button
          type="submit"
          isLoading={isSubmitting}
          className="w-full"
        >
          <Plus className="w-5 h-5 mr-2" />
          Agregar Tarea
        </Button>
      </div>
    </motion.form>
  )
}
