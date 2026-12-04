import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement, type ReactElement } from 'react'
import { EndScreen, type EndScreenProps } from './EndScreen'
import type { Question } from '../game/types'

const LAST_QUESTION: Question = {
  id: 'n1-6',
  night: 1,
  topic: 'quadratics',
  type: 'choice',
  prompt: 'Roots of x² = 9?',
  options: ['3 and -3', '3 only', '9 and -9', 'none'],
  answerIndex: 0,
  explanation: 'x² = 9 means x = ±3, so both 3 and -3 are roots.',
}

function render(overrides: Partial<EndScreenProps> = {}): string {
  const props: EndScreenProps = {
    status: 'survived',
    night: 1,
    correctCount: 4,
    total: 6,
    cleared: [],
    lastQuestion: LAST_QUESTION,
    calm: false,
    canNextNight: true,
    onRetry: vi.fn(),
    onMenu: vi.fn(),
    onNextNight: vi.fn(),
    ...overrides,
  }
  return renderToStaticMarkup(createElement(EndScreen, props) as ReactElement)
}

describe('EndScreen (survived)', () => {
  it('shows the dawn summary: title, night, count, haunted, explanation', () => {
    const markup = render()
    expect(markup).toContain('Dawn.')
    expect(markup).toContain('You survived Night I.')
    expect(markup).toContain('4 of 6 correct.')
    expect(markup).toContain('Haunted questions cleared: 0')
    expect(markup).toContain(LAST_QUESTION.explanation)
  })

  it('counts cleared haunted questions from the state field', () => {
    expect(render({ cleared: ['n2-3', 'n2-5'] })).toContain(
      'Haunted questions cleared: 2',
    )
  })

  it('shows Next night after Night I and Replay plus Menu', () => {
    const markup = render()
    expect(markup).toContain('Next night')
    expect(markup).toContain('Replay')
    expect(markup).toContain('Menu')
  })

  it('shows Night II in the copy and no Next night after Night II', () => {
    const markup = render({ night: 2 })
    expect(markup).toContain('You survived Night II.')
    expect(markup).not.toContain('Next night')
  })

  it('hides Next night when the other night has no questions', () => {
    expect(render({ canNextNight: false })).not.toContain('Next night')
  })

  it('omits the explanation block when the last question is unknown', () => {
    expect(render({ lastQuestion: null })).not.toContain('explanation')
  })
})

describe('EndScreen (possessed)', () => {
  it('shows the possession copy and Try again plus Menu', () => {
    const markup = render({ status: 'possessed', lastQuestion: null, cleared: [] })
    expect(markup).toContain('It has you.')
    expect(markup).toContain('Missed questions will return.')
    expect(markup).toContain('Try again')
    expect(markup).toContain('Menu')
    expect(markup).not.toContain('Replay')
    expect(markup).not.toContain('Dawn.')
  })

  it('uses the calm class so the fade replaces the lunge', () => {
    expect(render({ status: 'possessed', calm: true, lastQuestion: null })).toContain(
      'is-calm',
    )
  })

  it('renders the black veil layer that follows the lunge', () => {
    expect(render({ status: 'possessed', lastQuestion: null })).toContain(
      'end-screen-veil',
    )
  })
})
