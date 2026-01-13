import { render, screen, fireEvent } from '@testing-library/react'
import { Button, Input } from '@/components/atoms'

describe('Form Validation UI', () => {
  describe('Input validation states', () => {
    it('debería mostrar estado de error con mensaje', () => {
      render(
        <Input 
          placeholder="Email" 
          error="El email es requerido" 
        />
      )

      expect(screen.getByText('El email es requerido')).toBeInTheDocument()
    })

    it('debería aplicar estilos de error al input', () => {
      const { container } = render(
        <Input 
          placeholder="Email" 
          error="Error" 
        />
      )

      const input = container.querySelector('input')
      expect(input).toHaveClass('border-red-500')
    })

    it('debería permitir escribir en el input', () => {
      render(<Input placeholder="Nombre" />)
      
      const input = screen.getByPlaceholderText('Nombre')
      fireEvent.change(input, { target: { value: 'Juan' } })
      
      expect(input).toHaveValue('Juan')
    })

    it('debería manejar el evento onChange', () => {
      const handleChange = jest.fn()
      render(<Input placeholder="Test" onChange={handleChange} />)
      
      const input = screen.getByPlaceholderText('Test')
      fireEvent.change(input, { target: { value: 'test' } })
      
      expect(handleChange).toHaveBeenCalled()
    })
  })

  describe('Button states', () => {
    it('debería mostrar spinner cuando isLoading es true', () => {
      const { container } = render(<Button isLoading>Guardar</Button>)
      
      const spinner = container.querySelector('.animate-spin')
      expect(spinner).toBeInTheDocument()
    })

    it('debería deshabilitar el botón cuando isLoading es true', () => {
      render(<Button isLoading>Guardar</Button>)
      
      const button = screen.getByRole('button')
      expect(button).toBeDisabled()
    })

    it('debería deshabilitar el botón cuando disabled es true', () => {
      render(<Button disabled>Submit</Button>)
      
      const button = screen.getByRole('button')
      expect(button).toBeDisabled()
    })

    it('debería ejecutar onClick cuando no está deshabilitado', () => {
      const handleClick = jest.fn()
      render(<Button onClick={handleClick}>Click me</Button>)
      
      fireEvent.click(screen.getByRole('button'))
      expect(handleClick).toHaveBeenCalledTimes(1)
    })

    it('no debería ejecutar onClick cuando está deshabilitado', () => {
      const handleClick = jest.fn()
      render(<Button disabled onClick={handleClick}>Click me</Button>)
      
      fireEvent.click(screen.getByRole('button'))
      expect(handleClick).not.toHaveBeenCalled()
    })
  })

  describe('Form submission flow', () => {
    it('debería simular un flujo de formulario completo', () => {
      const handleSubmit = jest.fn((e) => e.preventDefault())
      
      render(
        <form onSubmit={handleSubmit}>
          <Input placeholder="Título" />
          <Input placeholder="Descripción" />
          <Button type="submit">Crear</Button>
        </form>
      )

      const titleInput = screen.getByPlaceholderText('Título')
      const descInput = screen.getByPlaceholderText('Descripción')
      
      fireEvent.change(titleInput, { target: { value: 'Mi tarea' } })
      fireEvent.change(descInput, { target: { value: 'Descripción de la tarea' } })
      
      expect(titleInput).toHaveValue('Mi tarea')
      expect(descInput).toHaveValue('Descripción de la tarea')
      
      fireEvent.click(screen.getByRole('button', { name: 'Crear' }))
      expect(handleSubmit).toHaveBeenCalled()
    })
  })
})
