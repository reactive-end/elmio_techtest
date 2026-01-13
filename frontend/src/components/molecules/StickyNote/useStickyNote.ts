import { useRef, useEffect, useCallback, useState } from 'react'
import gsap from 'gsap'
import { useTodoStore } from '@/store/todo.store'
import type { Todo } from '@/types/todo.types'

/**
 * Paleta de colores pastel para las notas adhesivas
 * Cada color incluye gradiente de fondo y color de texto
 */
const COLORS = [
  { bg: 'from-yellow-200 to-yellow-300', text: 'text-gray-900' },
  { bg: 'from-pink-200 to-pink-300', text: 'text-gray-900' },
  { bg: 'from-cyan-200 to-cyan-300', text: 'text-gray-900' },
  { bg: 'from-purple-200 to-purple-300', text: 'text-gray-900' },
  { bg: 'from-green-200 to-green-300', text: 'text-gray-900' },
  { bg: 'from-orange-200 to-orange-300', text: 'text-gray-900' },
]

/**
 * Genera un color para una nota basado en su ID y posición
 * Evita colores consecutivos iguales para mejor visualización
 * @param id - UUID de la nota
 * @param index - Índice de la nota en la lista
 * @param previousColors - Array de colores de notas anteriores
 * @returns Objeto con gradiente de fondo y color de texto
 */
function getColorFromId(id: string, index: number, previousColors: string[] = []) {
  let hash = 0
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash)
  }
  
  let colorIndex = Math.abs(hash) % COLORS.length
  const selectedColor = COLORS[colorIndex]
  
  const previousColor = index > 0 ? previousColors[index - 1] : null
  
  if (previousColor && selectedColor.bg === previousColor) {
    colorIndex = (colorIndex + 1) % COLORS.length
  }
  
  return COLORS[colorIndex]
}

/**
 * Hook personalizado para gestionar el comportamiento de una nota adhesiva
 * Maneja posicionamiento, arrastre con grilla, detección de colisiones,
 * edición, eliminación y persistencia en localStorage
 * @param todo - Objeto de tarea a mostrar en la nota
 * @param index - Índice de la nota en la lista
 * @returns Estado y funciones para controlar la nota
 */
export function useStickyNote(todo: Todo, index: number) {
  const noteRef = useRef<HTMLDivElement>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editTitle, setEditTitle] = useState(todo.title)
  const [editDescription, setEditDescription] = useState(todo.description || '')
  
  const { toggleTodo, updateTodo, deleteTodo, todos } = useTodoStore()
  
  const [position, setPosition] = useState(() => {
    const saved = localStorage.getItem(`note-pos-${todo.id}`)
    if (saved) {
      return JSON.parse(saved) as { x: number; y: number }
    }
    
    const NOTE_WIDTH = 280
    const NOTE_HEIGHT = 220
    const COLUMNS = 4
    
    const col = index % COLUMNS
    const row = Math.floor(index / COLUMNS)
    const initialX = col * NOTE_WIDTH
    const initialY = row * NOTE_HEIGHT
    
    const isPositionOccupied = (x: number, y: number) => {
      if (!todos) return false
      
      return todos.some((t) => {
        if (t.id === todo.id) return false
        
        const saved = localStorage.getItem(`note-pos-${t.id}`)
        if (!saved) return false
        
        const pos = JSON.parse(saved) as { x: number; y: number }
        const isOverlappingX = x < pos.x + NOTE_WIDTH && x + NOTE_WIDTH > pos.x
        const isOverlappingY = y < pos.y + NOTE_HEIGHT && y + NOTE_HEIGHT > pos.y
        
        return isOverlappingX && isOverlappingY
      })
    }
    
    if (isPositionOccupied(initialX, initialY)) {
      let testX = initialX
      let testY = initialY
      let attempts = 0
      const maxAttempts = 100
      
      while (attempts < maxAttempts) {
        if (!isPositionOccupied(testX, testY)) {
          return { x: testX, y: testY }
        }
        
        testX += NOTE_WIDTH
        
        if (testX >= COLUMNS * NOTE_WIDTH) {
          testX = 0
          testY += NOTE_HEIGHT
        }
        
        attempts++
      }
    }
    
    return { 
      x: initialX, 
      y: initialY 
    }
  })
  const previousColors = todos ? todos.slice(0, index).map(t => getColorFromId(t.id, 0).bg) : []
  const color = getColorFromId(todo.id, index, previousColors)

  useEffect(() => {
    const note = noteRef.current
    if (!note || isEditing) return

    const GRID_SIZE = 20
    const NOTE_WIDTH = 256
    const NOTE_HEIGHT = 192
    
    let startX = 0
    let startY = 0
    let initialX = position.x
    let initialY = position.y

    const snapToGrid = (value: number) => {
      return Math.round(value / GRID_SIZE) * GRID_SIZE
    }

    const getContainerBounds = () => {
      const container = note.parentElement
      if (!container) return { maxX: 0, maxY: 0 }
      
      const containerStyle = window.getComputedStyle(container)
      const minWidth = parseInt(containerStyle.minWidth) || container.scrollWidth
      
      return {
        maxX: minWidth - NOTE_WIDTH - 32,
        maxY: container.clientHeight - NOTE_HEIGHT - 32,
      }
    }

    const getOccupiedPositions = () => {
      const positions: { x: number; y: number; id: string }[] = []
      
      if (!todos) return positions
      
      todos.forEach((t) => {
        if (t.id === todo.id) return
        
        const saved = localStorage.getItem(`note-pos-${t.id}`)
        if (saved) {
          const pos = JSON.parse(saved) as { x: number; y: number }
          positions.push({ x: pos.x, y: pos.y, id: t.id })
        }
      })
      
      return positions
    }

    const isPositionOccupied = (x: number, y: number) => {
      const occupiedPositions = getOccupiedPositions()
      
      return occupiedPositions.some(pos => {
        const isOverlappingX = x < pos.x + NOTE_WIDTH && x + NOTE_WIDTH > pos.x
        const isOverlappingY = y < pos.y + NOTE_HEIGHT && y + NOTE_HEIGHT > pos.y
        
        return isOverlappingX && isOverlappingY
      })
    }

    const onMouseDown = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('button, input, textarea')) return
      
      startX = e.clientX
      startY = e.clientY
      initialX = position.x
      initialY = position.y

      gsap.to(note, { scale: 1.05, zIndex: 100, duration: 0.2, ease: 'power2.out' })
      
      document.addEventListener('mousemove', onMouseMove)
      document.addEventListener('mouseup', onMouseUp)
    }

    const onMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - startX
      const dy = e.clientY - startY
      let newX = initialX + dx
      let newY = initialY + dy

      const bounds = getContainerBounds()
      newX = Math.max(0, Math.min(newX, bounds.maxX))
      newY = Math.max(0, Math.min(newY, bounds.maxY))

      const snappedX = snapToGrid(newX)
      const snappedY = snapToGrid(newY)

      if (!isPositionOccupied(snappedX, snappedY)) {
        gsap.to(note, { x: snappedX, y: snappedY, duration: 0.1, ease: 'power2.out' })
      }
    }

    const onMouseUp = (e: MouseEvent) => {
      const dx = e.clientX - startX
      const dy = e.clientY - startY
      let newX = initialX + dx
      let newY = initialY + dy

      const bounds = getContainerBounds()
      newX = Math.max(0, Math.min(newX, bounds.maxX))
      newY = Math.max(0, Math.min(newY, bounds.maxY))

      const snappedX = snapToGrid(newX)
      const snappedY = snapToGrid(newY)
      
      let finalX = snappedX
      let finalY = snappedY
      
      if (isPositionOccupied(snappedX, snappedY)) {
        finalX = initialX
        finalY = initialY
      }
      
      const newPos = { x: finalX, y: finalY }
      
      setPosition(newPos)
      localStorage.setItem(`note-pos-${todo.id}`, JSON.stringify(newPos))

      gsap.to(note, { 
        x: finalX, 
        y: finalY, 
        scale: 1, 
        zIndex: 1, 
        duration: 0.3, 
        ease: 'elastic.out(1, 0.5)' 
      })
      
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }

    note.addEventListener('mousedown', onMouseDown)

    return () => {
      note.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }
  }, [todo.id, position, isEditing, todos])

  useEffect(() => {
    if (noteRef.current) {
      gsap.set(noteRef.current, { x: position.x, y: position.y })
    }
  }, [position])

  const handleToggle = useCallback(() => {
    toggleTodo(todo.id, !todo.isCompleted)
  }, [todo.id, todo.isCompleted, toggleTodo])

  const handleDelete = useCallback(() => {
    setShowDeleteModal(true)
  }, [])

  const confirmDelete = useCallback(() => {
    if (noteRef.current) {
      gsap.to(noteRef.current, {
        scale: 0,
        rotation: 20,
        opacity: 0,
        duration: 0.3,
        ease: 'power2.in',
        onComplete: () => {
          deleteTodo(todo.id)
        },
      })
    } else {
      deleteTodo(todo.id)
    }
  }, [todo.id, deleteTodo])

  const handleEdit = useCallback(() => {
    setEditTitle(todo.title)
    setEditDescription(todo.description || '')
    setIsEditing(true)
  }, [todo.title, todo.description])

  const handleSave = useCallback(async () => {
    if (editTitle.trim()) {
      await updateTodo(todo.id, {
        title: editTitle.trim(),
        description: editDescription.trim() || undefined,
      })
      setIsEditing(false)
    }
  }, [todo.id, editTitle, editDescription, updateTodo])

  const handleCancel = useCallback(() => {
    setEditTitle(todo.title)
    setEditDescription(todo.description || '')
    setIsEditing(false)
  }, [todo.title, todo.description])

  return {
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
  }
}
