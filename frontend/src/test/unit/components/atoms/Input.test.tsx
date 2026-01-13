import { render, screen, fireEvent } from '@testing-library/react'
import { Input } from '@/components/atoms'

describe('Input', () => {
  it('debería renderizar correctamente', () => {
    render(<Input placeholder="Test input" />)
    expect(screen.getByPlaceholderText('Test input')).toBeInTheDocument()
  })

  it('debería manejar el evento onChange', () => {
    const handleChange = jest.fn()
    render(<Input onChange={handleChange} />)
    
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'test value' } })
    
    expect(handleChange).toHaveBeenCalled()
  })

  it('debería mostrar el mensaje de error cuando se proporciona', () => {
    render(<Input error="Campo requerido" />)
    expect(screen.getByText('Campo requerido')).toBeInTheDocument()
  })

  it('debería aplicar estilos de error cuando hay error', () => {
    render(<Input error="Error" />)
    const input = screen.getByRole('textbox')
    expect(input).toHaveClass('border-red-500')
  })

  it('debería aceptar el valor proporcionado', () => {
    render(<Input value="test value" onChange={() => {}} />)
    expect(screen.getByDisplayValue('test value')).toBeInTheDocument()
  })

  it('debería estar deshabilitado cuando disabled es true', () => {
    render(<Input disabled />)
    expect(screen.getByRole('textbox')).toBeDisabled()
  })
})
