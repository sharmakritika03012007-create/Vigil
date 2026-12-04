import type { Night, Question } from '../game/types'

export interface EndScreenProps {
  status: 'survived' | 'possessed'
  night: Night | null
  /** Correct answers this night, for the summary line. */
  correctCount: number
  /** Questions in the queue this night. */
  total: number
  /** Haunted question ids cleared this night. */
  cleared: string[]
  /** The final question answered; its explanation is shown on the survived screen. */
  lastQuestion: Question | null
  /** Calm mode: the possession fades to black instead of the lunge. */
  calm: boolean
  /** True when Night II has questions and a "Next night" button may show. */
  canNextNight: boolean
  /** Replays the same night. */
  onRetry: () => void
  /** Returns to the title screen. */
  onMenu: () => void
  /** Starts the other night (Night II after surviving Night I). */
  onNextNight: () => void
}

const NIGHT_LABELS: Record<1 | 2, string> = { 1: 'I', 2: 'II' }

/**
 * The two night endings. Possessed: the corridor lunges (or, in calm
 * mode, fades) and the veil settles to black before the copy appears.
 * Survived: a dawn gradient grows from the top right while the ghost
 * is already gone. All motion is CSS; the component holds no rules.
 */
export function EndScreen({
  status,
  night,
  correctCount,
  total,
  cleared,
  lastQuestion,
  calm,
  canNextNight,
  onRetry,
  onMenu,
  onNextNight,
}: EndScreenProps) {
  const survived = status === 'survived'
  const label = night !== null ? NIGHT_LABELS[night] : ''
  const showNextNight = survived && night === 1 && canNextNight

  return (
    <section
      className={[
        'end-screen',
        survived ? 'is-survived' : 'is-possessed',
        calm ? 'is-calm' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label="Night over"
    >
      {/* Possessed: the veil settles to black, matching the 400 ms lunge
          (800 ms in calm mode) that the corridor layer plays underneath. */}
      {!survived && <div className="end-screen-veil" aria-hidden="true" />}

      {/* Survived: a warm dawn gradient grows from the top right. */}
      {survived && <div className="end-screen-dawn" aria-hidden="true" />}

      <div className="end-screen-body">
        <h2 className="end-screen-title">{survived ? 'Dawn.' : 'It has you.'}</h2>

        {survived ? (
          <div className="end-screen-summary">
            <p className="end-screen-line">You survived Night {label}.</p>
            <p className="end-screen-line">
              {correctCount} of {total} correct.
            </p>
            <p className="end-screen-line">
              Haunted questions cleared: {cleared.length}
            </p>
            {lastQuestion !== null && (
              <p className="end-screen-explanation">{lastQuestion.explanation}</p>
            )}
          </div>
        ) : (
          <p className="end-screen-line">Missed questions will return.</p>
        )}

        <div className="end-screen-actions">
          {survived ? (
            <>
              {showNextNight && (
                <button type="button" className="btn-primary" onClick={onNextNight}>
                  Next night
                </button>
              )}
              <button
                type="button"
                className={showNextNight ? 'btn-secondary' : 'btn-primary'}
                onClick={onRetry}
              >
                Replay
              </button>
            </>
          ) : (
            <button type="button" className="btn-primary" onClick={onRetry}>
              Try again
            </button>
          )}
          <button type="button" className="btn-secondary" onClick={onMenu}>
            Menu
          </button>
        </div>
      </div>
    </section>
  )
}

export default EndScreen
