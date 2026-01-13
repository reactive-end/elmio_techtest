import { AlertTriangle } from 'lucide-react'
import { Modal, Button } from '@/components/atoms'

export interface ConfirmDeleteModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  todoTitle?: string
  isDeleting?: boolean
}

export function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  todoTitle,
  isDeleting = false,
}: ConfirmDeleteModalProps) {
  const handleConfirm = () => {
    onConfirm()
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Eliminar Nota">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
          <AlertTriangle className="w-4 h-4 text-red-400" />
          <span>Esta acción no se puede deshacer</span>
        </div>

        <p className="text-gray-300">
          ¿Estás seguro de que deseas eliminar esta nota?
        </p>

        {todoTitle && (
          <div className="bg-black/40 border border-white/10 rounded-lg p-3">
            <p className="text-sm font-medium text-white">{todoTitle}</p>
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 bg-white/5 hover:bg-white/10 text-gray-300 border-white/10"
          >
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            isLoading={isDeleting}
            className="flex-1 bg-red-500/60 hover:bg-red-500/80 text-white hover:shadow-red-500/60"
          >
            Eliminar
          </Button>
        </div>
      </div>
    </Modal>
  )
}
