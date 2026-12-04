import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { NightSelect } from './NightSelect'
import type { Night } from '../game/types'

function render(available: Record<Night, boolean>) {
  return renderToStaticMarkup(
    createElement(NightSelect, { available, onStart: vi.fn() }),
  )
}

describe('NightSelect', () => {
  it('renders the title and both night buttons', () => {
    const markup = render({ 1: true, 2: true })
    expect(markup).toContain('VIGIL')
    expect(markup).toContain('NIGHT I')
    expect(markup).toContain('NIGHT II')
  })

  it('disables a night that has no core questions', () => {
    const markup = render({ 1: true, 2: false })
    expect(markup).toContain('disabled')
    // Exactly one disabled button: Night II, not Night I.
    expect(markup.match(/disabled/g)?.length).toBe(1)
    expect(markup.indexOf('NIGHT II')).toBeGreaterThan(markup.indexOf('disabled'))
  })
})
