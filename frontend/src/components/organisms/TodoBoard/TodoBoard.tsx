import { useEffect } from 'react'
import { Plus, Sparkles, RefreshCw, WifiOff } from 'lucide-react'
import { Button, Spinner } from '@/components/atoms'
import { StickyNote } from '@/components/molecules'
import { CreateTodoModal } from '../CreateTodoModal'
import { useTodoBoard } from './useTodoBoard'

export function TodoBoard() {
  const {
    todos,
    total,
    isLoading,
    error,
    isModalOpen,
    openModal,
    closeModal,
    clearError,
    handleRetry,
  } = useTodoBoard()

  useEffect(() => {
    if (error) {
      const timer = setTimeout(clearError, 5000)
      return () => clearTimeout(timer)
    }
  }, [error, clearError])

  if (error && todos.length === 0) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col gap-2 justify-center items-center text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mb-2">
            <WifiOff className="w-10 h-10 text-red-400" />
          </div>
          <h3 className="text-xl font-bold text-white">Error de Conexión</h3>
          <p className="text-gray-400 mb-4">{error}</p>
          <Button onClick={handleRetry} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Reintentar
          </Button>
        </div>
      </div>
    )
  }

  if (isLoading && todos.length === 0) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col gap-2 justify-center items-center text-center">
          <Spinner size="lg" />
          <p className="mt-4 text-gray-400">Cargando tareas...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      {error && (
        <div className="fixed top-4 right-4 z-50 px-4 py-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-400 backdrop-blur-sm">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between mb-8">
        <span className="text-gray-400">{total} nota{total !== 1 ? 's' : ''}</span>
        <Button onClick={openModal} className="gap-2">
          <Plus className="w-5 h-5" />
          Nueva Nota
        </Button>
      </div>

      {todos.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[50vh] text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-r from-[#bd34fe]/20 to-[#41d1ff]/20 flex items-center justify-center mb-6">
            <Sparkles className="w-10 h-10 text-[#bd34fe]" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">¡Empieza a crear!</h3>
          <p className="text-gray-400 mb-6 max-w-md">
            Crea tu primera nota y organízala como quieras. Puedes arrastrar y mover las notas a tu gusto.
          </p>
          <Button onClick={openModal} className="gap-2">
            <Plus className="w-5 h-5" />
            Crear Primera Nota
          </Button>
        </div>
      ) : (
        <div className="relative min-h-[600px] rounded-2xl border border-[#2e2e2e] bg-[#1a1a1a]/50 overflow-x-auto overflow-y-hidden scrollbar-hide">
          <div className="absolute inset-0 bg-grid opacity-50 pointer-events-none" />
          <div className="relative p-4" style={{ minWidth: `${Math.ceil(todos.length / 4) * 280 * 4}px`, height: '600px' }}>
            {todos.map((todo, index) => (
              <StickyNote key={todo.id} todo={todo} index={index} />
            ))}
          </div>
        </div>
      )}

      <CreateTodoModal isOpen={isModalOpen} onClose={closeModal} />
    </div>
  )
}
