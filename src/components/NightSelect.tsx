import { APP_TITLE } from '../game/rules'
import type { Night } from '../game/types'

export interface NightSelectProps {
  /** True when that night has core questions to play. */
  available: Record<Night, boolean>
  /** Starts the chosen night. */
  onStart: (night: Night) => void
}

const NIGHTS: { night: Night; label: string }[] = [
  { night: 1, label: 'NIGHT I' },
  { night: 2, label: 'NIGHT II' },
]

/**
 * The title screen: the game name in the Display font and one button per
 * night. Both nights are always shown; a night with no questions is
 * disabled instead of hidden, so the menu never changes shape.
 */
export function NightSelect({ available, onStart }: NightSelectProps) {
  return (
    <section className="night-select" aria-label="Choose a night">
      <h1 className="night-select-title">{APP_TITLE.toUpperCase()}</h1>
      <p className="night-select-tag">The corridor is waiting.</p>

      <div className="night-select-nights">
        {NIGHTS.map(({ night, label }) => (
          <button
            key={night}
            type="button"
            className="btn-primary night-select-start"
            disabled={!available[night]}
            onClick={() => onStart(night)}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="night-select-hint">Answer well. Wrong answers bring it closer.</p>
    </section>
  )
}

export default NightSelect
