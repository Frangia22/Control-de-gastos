import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { Modal, ModalView } from './Modal'

afterEach(cleanup)

describe('Modal', () => {
  it('se abre como un <dialog> modal nativo con nombre accesible', () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal')
    render(<Modal header='Agregar ingreso' onClick={vi.fn()}><p>contenido</p></Modal>)

    expect(showModal).toHaveBeenCalledTimes(1)
    const dialog = screen.getByRole('dialog', { name: 'Agregar ingreso' })
    expect(dialog.tagName).toBe('DIALOG')
    showModal.mockRestore()
  })

  it('no declara role ni aria-modal a mano (los aporta el <dialog> nativo)', () => {
    render(<Modal header='Agregar ingreso' onClick={vi.fn()}><p>contenido</p></Modal>)
    const dialog = document.querySelector('dialog') as HTMLDialogElement
    expect(dialog).not.toHaveAttribute('role')
    expect(dialog).not.toHaveAttribute('aria-modal')
  })

  it('al abrir enfoca el título y no un botón (sin aro de foco sobre Cerrar)', () => {
    render(<Modal header='Agregar ingreso' onClick={vi.fn()}><p>contenido</p></Modal>)
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Agregar ingreso' }))
  })

  it('cierra con Escape (evento cancel) sin dejar que el navegador lo cierre solo', () => {
    const onClick = vi.fn()
    render(<Modal header='Agregar ingreso' onClick={onClick}><p>contenido</p></Modal>)
    const dialog = document.querySelector('dialog') as HTMLDialogElement
    const cancel = createEvent('cancel', dialog, { cancelable: true })

    fireEvent(dialog, cancel)

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(cancel.defaultPrevented).toBe(true)
  })

  it('cierra al tocar el backdrop pero no al tocar el contenido', () => {
    const onClick = vi.fn()
    render(<Modal header='Agregar ingreso' onClick={onClick}><p>contenido</p></Modal>)
    const dialog = document.querySelector('dialog') as HTMLDialogElement

    fireEvent.click(screen.getByText('contenido'))
    expect(onClick).not.toHaveBeenCalled()

    fireEvent.click(dialog)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('cierra con el botón Cerrar', () => {
    const onClick = vi.fn()
    render(<Modal header='Agregar ingreso' onClick={onClick}><p>contenido</p></Modal>)
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('renderiza el footer fuera del área con scroll para que nunca quede tapado', () => {
    render(
      <Modal header='Agregar ingreso' onClick={vi.fn()} footer={<button type='submit' form='f'>Guardar</button>}>
        <p>contenido</p>
      </Modal>
    )
    const body = screen.getByText('contenido').closest('[data-modal-body]') as HTMLElement
    const submit = screen.getByRole('button', { name: 'Guardar' })

    expect(body).not.toBeNull()
    expect(body.contains(submit)).toBe(false)
    expect(submit.closest('[data-modal-footer]')).not.toBeNull()
  })

  it('no tiene violaciones axe', async () => {
    const { container } = render(<Modal header='Agregar ingreso' onClick={vi.fn()}><p>contenido</p></Modal>)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('ModalView', () => {
  it('permanece cerrado mientras open es false y se abre al pasar a true', () => {
    const { rerender } = render(<ModalView header='Operación' open={false} onClose={vi.fn()}><p>detalle</p></ModalView>)
    const dialog = document.querySelector('dialog') as HTMLDialogElement
    expect(dialog).not.toHaveAttribute('open')

    rerender(<ModalView header='Operación' open onClose={vi.fn()}><p>detalle</p></ModalView>)
    expect(dialog).toHaveAttribute('open')

    rerender(<ModalView header='Operación' open={false} onClose={vi.fn()}><p>detalle</p></ModalView>)
    expect(dialog).not.toHaveAttribute('open')
  })

  it('cierra con Escape llamando a onClose', () => {
    const onClose = vi.fn()
    render(<ModalView header='Operación' open onClose={onClose}><p>detalle</p></ModalView>)
    fireEvent(document.querySelector('dialog') as HTMLDialogElement, createEvent('cancel', document.querySelector('dialog') as HTMLDialogElement, { cancelable: true }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
