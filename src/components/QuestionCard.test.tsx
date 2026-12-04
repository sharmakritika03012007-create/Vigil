import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { QuestionCard } from './QuestionCard'
import { keyToOption } from './option-key'
import type { Question } from '../game/types'

const choiceQuestion: Question = {
  id: 'c1',
  night: 1,
  topic: 'Order of operations',
  type: 'choice',
  prompt: 'Evaluate 6 + 4 × 3 − 2',
  options: ['16', '28', '14', '22'],
  answerIndex: 0,
  explanation: 'Multiply first.',
}

const numericQuestion: Question = {
  id: 'n1',
  night: 2,
  topic: 'Linear equations',
  type: 'numeric',
  prompt: 'Solve for x: 3x + 5 = 20',
  answer: 5,
  explanation: 'Subtract 5, then divide by 3.',
}

// Static markup is enough for these render checks; the interactive key
// handling (1 to 4) is covered by keyToOption below.
function renderCard(props: {
  question: Question
  locked?: boolean
  result?: 'correct' | 'wrong' | 'timeout' | null
}) {
  return renderToStaticMarkup(
    createElement(QuestionCard, {
      question: props.question,
      secondsTotal: 25,
      secondsLeft: props.locked ? 25 : 10,
      locked: props.locked ?? false,
      result: props.result ?? null,
      onSubmit: vi.fn(),
    }),
  )
}

describe('keyToOption', () => {
  it('maps the digits 1 to 4 to option indexes 0 to 3', () => {
    expect(keyToOption('1')).toBe(0)
    expect(keyToOption('4')).toBe(3)
  })

  it('returns null for anything that is not 1 to 4', () => {
    expect(keyToOption('0')).toBeNull()
    expect(keyToOption('5')).toBeNull()
    expect(keyToOption('Enter')).toBeNull()
  })
})

describe('QuestionCard', () => {
  it('renders one full-width button per option', () => {
    const markup = renderCard({ question: choiceQuestion })
    const options = markup.match(/class="option[" ]/g) ?? []
    expect(options.length).toBe(4)
    expect(markup).toContain('16')
    expect(markup).toContain('22')
  })

  it('renders the countdown bar with the remaining time', () => {
    const markup = renderCard({ question: choiceQuestion })
    expect(markup).toContain('question-countdown')
    expect(markup).toContain('aria-valuenow="10"')
  })

  it('hides the countdown bar entirely when no timer is active', () => {
    const markup = renderToStaticMarkup(
      createElement(QuestionCard, {
        question: choiceQuestion,
        locked: false,
        result: null,
        onSubmit: vi.fn(),
      }),
    )
    expect(markup).not.toContain('question-countdown')
    expect(markup).not.toContain('progressbar')
  })

  it('marks the right option with a check and "Correct" once locked on a correct answer', () => {
    const markup = renderCard({ question: choiceQuestion, locked: true, result: 'correct' })
    expect(markup).toContain('is-correct')
    expect(markup).toContain('Correct')
    expect(markup).toContain('disabled')
  })

  it('marks the right option even when the answer was wrong (the reveal for the player)', () => {
    const markup = renderCard({ question: choiceQuestion, locked: true, result: 'timeout' })
    // Timeout: nothing was selected, so only the right option is marked.
    expect(markup).toContain('is-correct')
    expect(markup).not.toContain('Incorrect')
  })

  it('renders a large numeric input with an Answer button', () => {
    const markup = renderCard({ question: numericQuestion })
    expect(markup).toContain('numeric-input')
    expect(markup).toContain('type="submit"')
    expect(markup).toContain('Answer')
  })

  it('locks the numeric input after answering', () => {
    const markup = renderCard({ question: numericQuestion, locked: true, result: 'wrong' })
    expect(markup).toContain('disabled')
  })
})
