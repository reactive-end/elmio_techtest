import { Sparkles } from 'lucide-react'
import { Modal, Button, Input } from '@/components/atoms'
import { useCreateTodoModal } from './useCreateTodoModal'

export interface CreateTodoModalProps {
  isOpen: boolean
  onClose: () => void
}

export function CreateTodoModal({ isOpen, onClose }: CreateTodoModalProps) {
  const {
    title,
    description,
    errors,
    isSubmitting,
    setTitle,
    setDescription,
    handleSubmit,
  } = useCreateTodoModal(onClose)

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Crear Nueva Nota">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
          <Sparkles className="w-4 h-4 text-[#c4a7e7]" />
          <span>Las notas se pueden arrastrar y organizar</span>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Título
          </label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="¿Qué necesitas recordar?"
            maxLength={100}
            error={errors.title}
            className="bg-black/40 border-white/10 text-white placeholder:text-gray-500 focus:border-white/20"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">
            Descripción
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Añade más detalles (opcional)"
            maxLength={500}
            rows={3}
            className="w-full px-4 py-2.5 rounded-lg border bg-black/40 border-white/10 text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#c4a7e7]/50 focus:border-white/20 resize-none break-words"
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-400">{errors.description}</p>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="flex-1 bg-white/5 hover:bg-white/10 text-gray-300 border-white/10"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting}
            className="flex-1"
          >
            Crear Nota
          </Button>
        </div>
      </form>
    </Modal>
  )
}
