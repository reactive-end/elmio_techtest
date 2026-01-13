import { render, screen, fireEvent } from '@testing-library/react'
import { Modal } from '@/components/atoms'

describe('Modal Behavior', () => {
  const mockOnClose = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('debería renderizar children dentro del modal', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose}>
        <form>
          <input placeholder="Test input" />
          <button type="submit">Submit</button>
        </form>
      </Modal>
    )

    expect(screen.getByPlaceholderText('Test input')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument()
  })

  it('debería permitir interacción con elementos dentro del modal', () => {
    const handleSubmit = jest.fn((e) => e.preventDefault())
    
    render(
      <Modal isOpen={true} onClose={mockOnClose}>
        <form onSubmit={handleSubmit}>
          <input placeholder="Test input" />
          <button type="submit">Submit</button>
        </form>
      </Modal>
    )

    const input = screen.getByPlaceholderText('Test input')
    fireEvent.change(input, { target: { value: 'Test value' } })
    expect(input).toHaveValue('Test value')

    const submitButton = screen.getByRole('button', { name: 'Submit' })
    fireEvent.click(submitButton)
    expect(handleSubmit).toHaveBeenCalled()
  })

  it('debería mantener el foco dentro del modal', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <input placeholder="First input" />
        <input placeholder="Second input" />
      </Modal>
    )

    const firstInput = screen.getByPlaceholderText('First input')
    const secondInput = screen.getByPlaceholderText('Second input')

    firstInput.focus()
    expect(document.activeElement).toBe(firstInput)

    secondInput.focus()
    expect(document.activeElement).toBe(secondInput)
  })

  it('no debería renderizar el modal cuando isOpen cambia a false', () => {
    const { rerender } = render(
      <Modal isOpen={true} onClose={mockOnClose}>
        <p>Modal content</p>
      </Modal>
    )

    expect(screen.getByText('Modal content')).toBeInTheDocument()

    rerender(
      <Modal isOpen={false} onClose={mockOnClose}>
        <p>Modal content</p>
      </Modal>
    )

    expect(screen.queryByText('Modal content')).not.toBeInTheDocument()
  })
})
