import type { CSSProperties } from 'react'

const NIGHT_LABELS: Record<1 | 2, string> = { 1: 'I', 2: 'II' }

export interface HudProps {
  night: 1 | 2
  /** Questions answered this night, used for the dawn bar. */
  answered: number
  /** Total questions in the queue this night. */
  total: number
  /** True while the protective cross is held. */
  crossHeld: boolean
  /** Fires the scale-and-fade pulse as the cross is consumed. */
  crossUsed?: boolean
  /** Opens the settings panel. */
  onOpenSettings: () => void
}

/**
 * The top bar: night label, dawn progress bar, cross indicator and the
 * settings button. Purely presentational; it reads state and calls back.
 */
export function Hud({
  night,
  answered,
  total,
  crossHeld,
  crossUsed = false,
  onOpenSettings,
}: HudProps) {
  // Width follows answered / total; clamped so a bad value can't overflow.
  const progress = total > 0 ? Math.min(100, (answered / total) * 100) : 0
  const barStyle = { '--progress': `${progress}%` } as CSSProperties

  return (
    <header className="hud" data-night={night}>
      <p className="hud-label" aria-live="polite">
        NIGHT {NIGHT_LABELS[night]} · {answered} / {total}
      </p>

      <div
        className="hud-progress"
        role="progressbar"
        aria-label="Questions answered this night"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={Math.min(answered, total)}
      >
        <div className="hud-progress-fill" style={barStyle} />
      </div>

      {/* Cross indicator: dim until earned, glowing while held. The
          is-used class plays the scale-and-fade as it is consumed. */}
      <span
        className={`hud-cross${crossHeld ? ' is-held' : ''}${crossUsed ? ' is-used' : ''}`}
        title={crossHeld ? 'Cross held' : 'Cross not yet earned'}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          {/* A simple Latin cross, drawn with currentColor. */}
          <path
            className="hud-cross-icon"
            d="M11 2h2v6h5v2h-5v12h-2V10H6V8h5V2z"
            fill="currentColor"
          />
        </svg>
        <span className="visually-hidden">
          {crossHeld ? 'Cross held' : 'Cross not yet earned'}
        </span>
      </span>

      <button
        type="button"
        className="hud-settings"
        onClick={onOpenSettings}
        aria-label="Settings"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          {/* Gear outline, drawn with currentColor. */}
          <path
            d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm0 2a1.5 1.5 0 1 1 0 3
               1.5 1.5 0 0 1 0-3z"
            fill="currentColor"
          />
          <path
            d="M10.6 1.5h2.8l.4 2.3c.7.2 1.4.6 2 1l2.1-1 2 2-1.4 1.8c.2.7.3 1.4.3
               2.1l2 1v2.8l-2 1c-.1.7-.3 1.4-.6 2l1.3 1.9-2 2-2-1.3c-.6.4-1.3.7-2
               .9l-.4 2.3h-2.8l-.4-2.3c-.7-.2-1.4-.5-2-.9l-2 1.3-2-2 1.3-1.9c-.3-.6-.5-1.3-.6-2l-2-1v-2.8l2-1c0-.7.1-1.4.3-2.1L2.1 5.8l2-2 2.1 1c.6-.4 1.3-.8 2-1l.4-2.3z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
      </button>
    </header>
  )
}

export default Hud
