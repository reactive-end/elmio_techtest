import { render, screen } from '@testing-library/react'
import { Modal } from '@/components/atoms'

describe('Modal', () => {
  const mockOnClose = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('no debería renderizar nada cuando isOpen es false', () => {
    render(
      <Modal isOpen={false} onClose={mockOnClose}>
        <p>Contenido</p>
      </Modal>
    )
    expect(screen.queryByText('Contenido')).not.toBeInTheDocument()
  })

  it('debería renderizar el contenido cuando isOpen es true', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose}>
        <p>Contenido del modal</p>
      </Modal>
    )
    expect(screen.getByText('Contenido del modal')).toBeInTheDocument()
  })

  it('debería renderizar el título cuando se proporciona', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Título del Modal">
        <p>Contenido</p>
      </Modal>
    )
    expect(screen.getByText('Título del Modal')).toBeInTheDocument()
  })

  it('debería renderizar el botón de cerrar cuando hay título', () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title="Test">
        <p>Contenido</p>
      </Modal>
    )
    
    const closeButton = screen.getByRole('button')
    expect(closeButton).toBeInTheDocument()
  })
})
