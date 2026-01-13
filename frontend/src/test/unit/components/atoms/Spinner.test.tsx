import { render } from '@testing-library/react'
import { Spinner } from '@/components/atoms'

describe('Spinner', () => {
  it('debería renderizar correctamente', () => {
    const { container } = render(<Spinner />)
    expect(container.querySelector('.animate-spin')).toBeInTheDocument()
  })

  it('debería aplicar el tamaño sm correctamente', () => {
    const { container } = render(<Spinner size="sm" />)
    const spinner = container.querySelector('.animate-spin')
    expect(spinner).toHaveClass('w-4', 'h-4')
  })

  it('debería aplicar el tamaño lg correctamente', () => {
    const { container } = render(<Spinner size="lg" />)
    const spinner = container.querySelector('.animate-spin')
    expect(spinner).toHaveClass('w-12', 'h-12')
  })
})
