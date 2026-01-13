import { render, screen } from '@testing-library/react'
import { StickyNote } from '@/components/molecules'
import type { Todo } from '@/types/todo.types'

const mockTodo: Todo = {
  id: '1',
  title: 'Test Note',
  description: 'Test description',
  isCompleted: false,
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
}

jest.mock('@/store/todo.store', () => ({
  useTodoStore: () => ({
    toggleTodo: jest.fn(),
    updateTodo: jest.fn(),
    deleteTodo: jest.fn(),
  }),
}))

describe('StickyNote Interaction', () => {
  it('debería mostrar el título y descripción de la nota', () => {
    render(<StickyNote todo={mockTodo} index={0} />)
    
    expect(screen.getByText('Test Note')).toBeInTheDocument()
    expect(screen.getByText('Test description')).toBeInTheDocument()
  })

  it('debería mostrar la fecha de creación', () => {
    render(<StickyNote todo={mockTodo} index={0} />)
    
    const { container } = render(<StickyNote todo={mockTodo} index={0} />)
    const dateElement = container.querySelector('.text-xs.opacity-50')
    expect(dateElement).toBeInTheDocument()
  })

  it('debería mostrar el estado completado visualmente', () => {
    const completedTodo = { ...mockTodo, isCompleted: true }
    render(<StickyNote todo={completedTodo} index={0} />)
    
    const title = screen.getByText('Test Note')
    expect(title).toHaveClass('line-through')
  })

  it('debería tener botones de acción (editar, eliminar, completar)', () => {
    const { container } = render(<StickyNote todo={mockTodo} index={0} />)
    
    const buttons = container.querySelectorAll('button')
    expect(buttons.length).toBeGreaterThanOrEqual(3)
  })

  it('debería aplicar colores pastel al fondo', () => {
    const { container } = render(<StickyNote todo={mockTodo} index={0} />)
    
    const note = container.querySelector('.sticky-note')
    expect(note).toHaveClass('bg-gradient-to-br')
  })

  it('debería tener el pin decorativo en la parte superior', () => {
    const { container } = render(<StickyNote todo={mockTodo} index={0} />)
    
    const pin = container.querySelector('.bg-white\\/30.rounded-full')
    expect(pin).toBeInTheDocument()
  })

  it('debería renderizar notas en diferentes posiciones según el índice', () => {
    const { container: container1 } = render(<StickyNote todo={mockTodo} index={0} />)
    const { container: container2 } = render(<StickyNote todo={mockTodo} index={1} />)
    
    const note1 = container1.querySelector('.sticky-note')
    const note2 = container2.querySelector('.sticky-note')
    
    expect(note1).toBeInTheDocument()
    expect(note2).toBeInTheDocument()
  })

  it('debería mostrar descripción con opacidad reducida', () => {
    render(<StickyNote todo={mockTodo} index={0} />)
    
    const description = screen.getByText('Test description')
    expect(description).toHaveClass('opacity-80')
  })
})
