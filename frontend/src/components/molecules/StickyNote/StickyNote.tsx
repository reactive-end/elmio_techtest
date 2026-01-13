import { useEffect, useRef } from 'react'
import { Check, Pencil, Trash2, X, CheckCircle } from 'lucide-react'
import gsap from 'gsap'
import { cn } from '@/utils/cn'
import { ConfirmDeleteModal } from '@/components/organisms'
import { useStickyNote } from './useStickyNote'
import type { Todo } from '@/types/todo.types'

export interface StickyNoteProps {
  todo: Todo
  index: number
}

export function StickyNote({ todo, index }: StickyNoteProps) {
  const {
    noteRef,
    color,
    isEditing,
    showDeleteModal,
    setShowDeleteModal,
    editTitle,
    editDescription,
    setEditTitle,
    setEditDescription,
    handleToggle,
    handleDelete,
    confirmDelete,
    handleEdit,
    handleSave,
    handleCancel,
  } = useStickyNote(todo, index)

  const hasAnimated = useRef(false)

  useEffect(() => {
    if (noteRef.current && !hasAnimated.current) {
      hasAnimated.current = true
      gsap.fromTo(
        noteRef.current,
        { opacity: 0, scale: 0.5, rotation: -10 },
        {
          opacity: 1,
          scale: 1,
          rotation: (index % 2 === 0 ? 1 : -1) * (Math.random() * 3),
          duration: 0.5,
          delay: index * 0.1,
          ease: 'back.out(1.7)',
        }
      )
    }
  }, [index, noteRef])

  return (
    <div
      ref={noteRef}
      className={cn(
        'group sticky-note absolute w-64 min-h-48 rounded-lg p-4 shadow-xl',
        'bg-gradient-to-br',
        color.bg,
        'hover:shadow-2xl transition-shadow duration-300'
      )}
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-4 bg-white/30 rounded-full shadow-sm" />

      {isEditing ? (
        <div className="space-y-3">
          <input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className={cn(
              'w-full px-2 py-1 rounded bg-white/50 border-none outline-none',
              'placeholder:text-black/30 font-semibold break-words',
              color.text
            )}
            placeholder="Título"
            maxLength={100}
            autoFocus
            onClick={(e) => e.stopPropagation()}
          />
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            className={cn(
              'w-full px-2 py-1 rounded bg-white/50 border-none outline-none resize-none',
              'placeholder:text-black/30 text-sm scrollbar-hide break-words',
              color.text
            )}
            placeholder="Descripción"
            maxLength={500}
            rows={3}
            onClick={(e) => e.stopPropagation()}
          />
          <div className="flex gap-2 justify-end">
            <button
              onClick={(e) => { e.stopPropagation(); handleCancel(); }}
              className="p-1.5 rounded-full bg-white/30 hover:bg-white/50 transition-colors"
            >
              <X className={cn('w-4 h-4', color.text)} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleSave(); }}
              className="p-1.5 rounded-full bg-white/30 hover:bg-white/50 transition-colors"
            >
              <Check className={cn('w-4 h-4', color.text)} />
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3
              className={cn(
                'font-bold text-lg leading-tight break-words',
                color.text,
                todo.isCompleted && 'line-through opacity-60'
              )}
            >
              {todo.title}
            </h3>
            <button
              onClick={(e) => { e.stopPropagation(); handleToggle(); }}
              className={cn(
                'shrink-0 p-1 rounded-full transition-all',
                todo.isCompleted
                  ? 'bg-green-600 text-white'
                  : 'bg-white/30 hover:bg-white/50'
              )}
            >
              <CheckCircle className={cn('w-5 h-5', !todo.isCompleted && color.text)} />
            </button>
          </div>

          {todo.description && (
            <p
              className={cn(
                'text-sm leading-relaxed mb-4 break-words',
                color.text,
                'opacity-80',
                todo.isCompleted && 'line-through opacity-50'
              )}
            >
              {todo.description}
            </p>
          )}

          <div className="absolute bottom-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => { e.stopPropagation(); handleEdit(); }}
              className="p-1.5 rounded-full bg-white/30 hover:bg-white/50 transition-colors"
            >
              <Pencil className={cn('w-3.5 h-3.5', color.text)} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleDelete(); }}
              className="p-1.5 rounded-full bg-red-500/80 hover:bg-red-600 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5 text-white" />
            </button>
          </div>

          <div className="absolute bottom-3 left-3 text-xs opacity-50" style={{ color: 'rgba(0,0,0,0.5)' }}>
            {new Date(todo.createdAt).toLocaleDateString()}
          </div>
        </>
      )}

      <ConfirmDeleteModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={confirmDelete}
        todoTitle={todo.title}
      />
    </div>
  )
}
