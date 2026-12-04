import { describe, expect, it } from 'vitest'
import { answerAnnouncement, endAnnouncement, nightStartAnnouncement } from './announce'

describe('announcements', () => {
  it('announces the night start at fear 1', () => {
    expect(nightStartAnnouncement(1)).toBe('Night I begins. Fear level 1 of 4.')
    expect(nightStartAnnouncement(2)).toBe('Night II begins. Fear level 1 of 4.')
  })

  it('pairs the result word with the fear level after each answer', () => {
    expect(answerAnnouncement('correct', 1)).toBe(
      'Correct. Fear level 1 of 4. The ghost recedes.',
    )
    expect(answerAnnouncement('wrong', 2)).toBe(
      'Incorrect. Fear level 2 of 4. The ghost is closer.',
    )
    expect(answerAnnouncement('timeout', 3)).toBe(
      'Time is up. Incorrect. Fear level 3 of 4. The ghost is closer.',
    )
  })

  it('names the cross when it absorbs a miss', () => {
    expect(answerAnnouncement('cross', 1)).toContain('The cross shatters.')
    expect(answerAnnouncement('cross', 1)).toContain('Fear level 1 of 4.')
  })

  it('announces the two night ends', () => {
    expect(endAnnouncement('survived', 1, 4, 6)).toBe(
      'Dawn. You survived Night I. 4 of 6 correct.',
    )
    expect(endAnnouncement('possessed', 1)).toContain('It has you.')
  })
})
