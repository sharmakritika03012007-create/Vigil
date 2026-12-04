import { useEffect, useRef, useState } from 'react'
import type {
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { TIMER_SECONDS } from '../game/rules'
import type { Question, Result } from '../game/types'
import { keyToOption } from './option-key'

export interface QuestionCardProps {
  /** The question currently in play. */
  question: Question
  /** Full time budget for this question (25 s, 8 s in demo mode). */
  secondsTotal?: number
  /**
   * Remaining seconds; the caller owns the timer, the card only renders.
   * Omit it when no timer is active: the countdown bar is not shown.
   */
  secondsLeft?: number
  /** True once the parent resolved the answer; options lock and mark. */
  locked: boolean
  /** Result of the resolved answer; drives the check / cross markings. */
  result: Result | null
  /** Receives the raw answer: option index (choice) or typed text (numeric). */
  onSubmit: (input: string | number) => void
}

/** Results that mark the selected option as a miss. */
const MISSES: readonly Result[] = ['wrong', 'timeout', 'cross']

/**
 * The lower-third card: prompt, countdown bar, and either four option
 * buttons or a numeric input. The component never decides correctness;
 * it collects the answer and hands it to the parent via onSubmit.
 */
export function QuestionCard({
  question,
  secondsTotal = TIMER_SECONDS,
  secondsLeft,
  locked,
  result,
  onSubmit,
}: QuestionCardProps) {
  // The selected option index, kept locally until the parent locks.
  const [selected, setSelected] = useState<number | null>(null)
  // The typed answer for numeric questions, sent as a raw string.
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // A fresh question resets the local answer state (derived during
  // render, the sanctioned pattern for state that follows a prop).
  const [lastId, setLastId] = useState(question.id)
  if (lastId !== question.id) {
    setLastId(question.id)
    setSelected(null)
    setText('')
  }

  const isNumeric = question.type === 'numeric'
  const missed = result !== null && MISSES.includes(result)

  // Numeric inputs auto-focus, so Enter can submit immediately.
  useEffect(() => {
    if (isNumeric && !locked) inputRef.current?.focus()
  }, [isNumeric, locked])

  /** Choose an option: select it and hand the index to the parent. */
  function chooseOption(index: number) {
    if (locked) return
    setSelected(index)
    onSubmit(index)
  }

  /** Keys 1 to 4 pick an option while the card holds focus. */
  function handleKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (isNumeric || locked) return
    const option = keyToOption(event.key)
    if (option !== null && option < (question.options?.length ?? 0)) {
      event.preventDefault()
      chooseOption(option)
    }
  }

  /** Numeric submit: Enter or the button hands the raw string up. */
  function handleTextSubmit(event: FormEvent) {
    event.preventDefault()
    if (locked) return
    onSubmit(text)
  }

  // The countdown bar only exists while a timer drives the card; without
  // one (timer removed by scope) the question is answered at leisure.
  const timed = secondsLeft !== undefined
  const seconds = secondsLeft ?? secondsTotal
  const total = secondsTotal > 0 ? secondsTotal : 1
  const fraction = timed ? Math.max(0, Math.min(1, seconds / total)) : 1
  const urgent = timed && seconds <= 5

  return (
    <section
      className="question-card"
      aria-label={`Question: ${question.topic}`}
      onKeyDown={handleKeyDown}
    >
      {/* Countdown bar: only rendered while a timer is active. */}
      {timed && (
        <div
          className={`question-countdown${urgent ? ' is-urgent' : ''}`}
          role="progressbar"
          aria-label="Time remaining"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={Math.max(0, Math.ceil(seconds))}
        >
          <div
            className="question-countdown-fill"
            style={{ width: `${fraction * 100}%` }}
          />
        </div>
      )}

      <p className="question-prompt" id={`prompt-${question.id}`}>
        {question.prompt}
      </p>

      {isNumeric ? (
        <form className="numeric-form" onSubmit={handleTextSubmit}>
          <input
            ref={inputRef}
            className="numeric-input"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={text}
            disabled={locked}
            aria-label="Your answer. Use a comma or a dot for decimals."
            onChange={(event) => setText(event.target.value)}
            placeholder="Your answer"
          />
          <button
            type="submit"
            className="btn-primary"
            disabled={locked || text.trim() === ''}
          >
            Answer
          </button>
        </form>
      ) : (
        <div className="options" role="group" aria-labelledby={`prompt-${question.id}`}>
          {question.options?.map((option, index) => {
            // Markings only exist once the parent has locked the card.
            const isSelected = selected === index
            const isCorrectOption = index === question.answerIndex
            const showsCorrect = locked && isCorrectOption
            const showsWrong = locked && isSelected && missed

            let className = 'option'
            if (locked) className += ' is-locked'
            if (showsCorrect) className += ' is-correct'
            if (showsWrong) className += ' is-wrong'

            return (
              <button
                key={option}
                type="button"
                className={className}
                disabled={locked}
                onClick={() => chooseOption(index)}
              >
                <span className="option-key">{index + 1}</span>
                <span className="option-text">{option}</span>

                {showsCorrect && (
                  <span className="option-mark">
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <path
                        d="M20 6.5 9.5 17 4 11.5l1.4-1.4 4.1 4.1L18.6 5 20 6.5z"
                        fill="currentColor"
                      />
                    </svg>
                    <span className="option-word">Correct</span>
                  </span>
                )}
                {showsWrong && (
                  <span className="option-mark">
                    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                      <path
                        d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 5.7 18.3 4.3 16.9 9.2 12 4.3 7.1 5.7 5.7l4.9 4.9 4.9-4.9 1.4 1.4z"
                        fill="currentColor"
                      />
                    </svg>
                    <span className="option-word">Incorrect</span>
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default QuestionCard
