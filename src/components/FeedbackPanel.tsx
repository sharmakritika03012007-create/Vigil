import { useEffect, useRef } from 'react'
import type { Question, Result } from '../game/types'
import { ghostLine } from '../game/voice'

export interface FeedbackPanelProps {
  /** The question that was just answered. */
  question: Question
  /** How the answer resolved: 'cross' means wrong but absorbed by the cross. */
  result: Result
  /** True when the answer ran out of time (drives the timeout voice). */
  timedOut?: boolean
  /** True when a held cross absorbed a wrong answer (drives the cross voice). */
  crossUsed?: boolean
  /** Called when the player presses Continue. */
  onContinue: () => void
  /** Injected rng for the ghost line, so tests can pin the choice. */
  rng?: () => number
}

/** The correct answer as the player should see it: option text or number. */
function rightAnswerText(question: Question): string {
  if (question.type === 'choice') {
    const index = question.answerIndex ?? 0
    return question.options?.[index] ?? ''
  }
  return String(question.answer ?? '')
}

/**
 * Shown after each answer: result line in the Display font, one ghost
 * line, the explanation, the right answer when the player missed, and a
 * Continue button. Pure rendering; all rules live in src/game.
 */
export function FeedbackPanel({
  question,
  result,
  timedOut = false,
  crossUsed = false,
  onContinue,
  rng = Math.random,
}: FeedbackPanelProps) {
  const continueRef = useRef<HTMLButtonElement>(null)

  // Continue is auto-focused so Enter moves the night forward immediately.
  useEffect(() => {
    continueRef.current?.focus()
  }, [])

  const correct = result === 'correct'
  // A cross absorbing a miss is still an incorrect answer for the player.
  const missed = !correct

  // Which voice the ghost uses: cross, timeout, or the plain result.
  const voice: Parameters<typeof ghostLine>[0] =
    result === 'cross' || crossUsed
      ? 'cross'
      : timedOut || result === 'timeout'
        ? 'timeout'
        : result

  return (
    <section className="feedback-panel" aria-label="Answer feedback">
      {/* Result line: icon plus word, never colour alone. */}
      <p className={`feedback-result${correct ? ' is-correct' : ' is-wrong'}`}>
        <svg
          className="feedback-result-icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          {correct ? (
            <path
              d="M20 6.5 9.5 17 4 11.5l1.4-1.4 4.1 4.1L18.6 5 20 6.5z"
              fill="currentColor"
            />
          ) : (
            <path
              d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 5.7 18.3 4.3 16.9 9.2 12 4.3 7.1 5.7 5.7l4.9 4.9 4.9-4.9 1.4 1.4z"
              fill="currentColor"
            />
          )}
        </svg>
        <span className="feedback-result-word">{correct ? 'Correct' : 'Incorrect'}</span>
      </p>

      <p className="feedback-ghost" aria-live="polite">
        {ghostLine(voice, rng)}
      </p>

      {missed && (
        <p className="feedback-answer">
          <span className="feedback-answer-label">The right answer</span>
          <span className="feedback-answer-value">{rightAnswerText(question)}</span>
        </p>
      )}

      <p className="feedback-explanation">{question.explanation}</p>

      <button
        ref={continueRef}
        type="button"
        className="btn-primary feedback-continue"
        onClick={onContinue}
      >
        Continue
      </button>
    </section>
  )
}

export default FeedbackPanel
