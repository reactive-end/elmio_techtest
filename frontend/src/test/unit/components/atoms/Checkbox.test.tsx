import { render, screen, fireEvent } from '@testing-library/react'
import { Checkbox } from '@/components/atoms'

describe('Checkbox', () => {
  it('debería renderizar correctamente', () => {
    render(<Checkbox />)
    expect(screen.getByRole('checkbox')).toBeInTheDocument()
  })

  it('debería mostrar la etiqueta cuando se proporciona', () => {
    render(<Checkbox label="Aceptar términos" />)
    expect(screen.getByText('Aceptar términos')).toBeInTheDocument()
  })

  it('debería manejar el evento onChange', () => {
    const handleChange = jest.fn()
    render(<Checkbox onChange={handleChange} />)
    
    fireEvent.click(screen.getByRole('checkbox'))
    expect(handleChange).toHaveBeenCalled()
  })

  it('debería estar marcado cuando checked es true', () => {
    render(<Checkbox checked onChange={() => {}} />)
    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('debería no estar marcado cuando checked es false', () => {
    render(<Checkbox checked={false} onChange={() => {}} />)
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('debería estar deshabilitado cuando disabled es true', () => {
    render(<Checkbox disabled />)
    expect(screen.getByRole('checkbox')).toBeDisabled()
  })
})
