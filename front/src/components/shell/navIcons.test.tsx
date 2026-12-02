import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderNavIcon } from './navIcons'

describe('renderNavIcon', () => {
  it('dibuja el ícono activo relleno y el inactivo solo con trazo', () => {
    const { container: active } = render(renderNavIcon('HomeIcon', true))
    const { container: idle } = render(renderNavIcon('HomeIcon', false))

    expect(active.querySelector('svg')?.getAttribute('fill')).not.toBe('none')
    expect(idle.querySelector('svg')?.getAttribute('fill')).toBe('none')
  })
})