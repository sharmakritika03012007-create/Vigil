import { describe, expect, it } from 'vitest'
import { GHOST_LINES, ghostLine, linesFor } from './voice'
import type { GhostKind } from './voice'

/** rng stubs: 0 always picks the first line, near 1 the last. */
const first = () => 0
const last = () => 0.999999

describe('ghostLine', () => {
  it('returns one of the fixed correct lines', () => {
    const line = ghostLine('correct', () => 0.5)
    expect(GHOST_LINES.correct).toContain(line)
  })

  it('returns one of the fixed wrong lines', () => {
    const line = ghostLine('wrong', () => 0.5)
    expect(GHOST_LINES.wrong).toContain(line)
  })

  it('returns the single cross line', () => {
    expect(ghostLine('cross', first)).toBe('The cross shatters. It was enough. This time.')
    expect(ghostLine('cross', last)).toBe('The cross shatters. It was enough. This time.')
  })

  it('returns the single timeout line', () => {
    expect(ghostLine('timeout', first)).toBe("You hesitated. It didn't.")
    expect(ghostLine('timeout', last)).toBe("You hesitated. It didn't.")
  })

  it('returns the single haunted line', () => {
    expect(ghostLine('haunted', first)).toBe('This one remembers you.')
    expect(ghostLine('haunted', last)).toBe('This one remembers you.')
  })

  it('picks the first line when rng returns 0 and the last near 1', () => {
    expect(ghostLine('correct', first)).toBe(GHOST_LINES.correct[0])
    expect(ghostLine('correct', last)).toBe(GHOST_LINES.correct[2])
  })

  it('is deterministic: the same rng seed gives the same line', () => {
    let value = 0.42
    const rng = () => value
    expect(ghostLine('wrong', rng)).toBe(ghostLine('wrong', rng))
    value = 0.42
    expect(ghostLine('wrong', rng)).toBe(GHOST_LINES.wrong[1])
  })

  it('clamps out-of-range rng values instead of crashing', () => {
    expect(ghostLine('correct', () => 7)).toBe(GHOST_LINES.correct[2])
    expect(ghostLine('correct', () => -1)).toBe(GHOST_LINES.correct[0])
  })
})

describe('linesFor', () => {
  it('exposes the full sets for multi-line kinds', () => {
    expect(linesFor('correct')).toHaveLength(3)
    expect(linesFor('wrong')).toHaveLength(3)
    const single: GhostKind[] = ['cross', 'timeout', 'haunted']
    for (const kind of single) expect(linesFor(kind)).toHaveLength(1)
  })
})
