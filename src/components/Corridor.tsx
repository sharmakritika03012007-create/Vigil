import { useEffect, useState } from 'react'
import type { Fear, Result } from '../game/types'

// The four corridor images, level 0 (safe) to 3 (close).
// Alt text comes verbatim from design-system.md.
const IMAGES = [
  { name: 'corridor-0-safe.webp', alt: 'An empty, lit corridor' },
  { name: 'corridor-1-far.webp', alt: 'A hooded figure far down the dim corridor' },
  { name: 'corridor-2-mid.webp', alt: 'The hooded figure halfway down the corridor' },
  { name: 'corridor-3-close.webp', alt: 'The hooded figure right beside you' },
]

export interface CorridorProps {
  fear: Fear
  /** Answers given so far; keys the one-shot effects so they replay each answer. */
  answered: number
  /** Result of the most recent answer; picks which one-shot effect plays. */
  lastResult: Result | null
  calm: boolean
  /** True on the survived end screen: the ghost is gone, the dawn arrives. */
  survived: boolean
}

/**
 * The visual stage. Everything visual is driven by data attributes on the
 * root element; this component holds no game rules.
 */
export function Corridor({ fear, answered, lastResult, calm, survived }: CorridorProps) {
  // The visible image is min(fear, 3): fear 4 reuses the close image.
  // On the survived screen the ghost is gone, whatever the final fear.
  const visual = survived ? 0 : Math.min(fear, 3)

  // Trend follows the last answer: a correct answer lowers fear (the
  // crossfade eases back over 600 ms), a wrong one raises it (450 ms), and
  // an absorbed cross leaves fear untouched.
  const trend: 'up' | 'down' | 'none' =
    lastResult === 'correct'
      ? 'down'
      : lastResult === 'wrong' || lastResult === 'timeout'
        ? 'up'
        : 'none'

  // Preload all four images on mount so crossfades never wait on the network.
  useEffect(() => {
    for (const img of IMAGES) {
      const preloader = new Image()
      preloader.src = `${import.meta.env.BASE_URL}images/${img.name}`
    }
  }, [])

  // One-shot shake on a wrong answer (skipped in calm mode). The timers are
  // cleared if the inputs change, so the class can never stick.
  const [shaking, setShaking] = useState(false)
  useEffect(() => {
    if (answered === 0 || calm) return
    if (lastResult !== 'wrong' && lastResult !== 'timeout') return
    const start = setTimeout(() => setShaking(true), 0)
    const stop = setTimeout(() => setShaking(false), 180)
    return () => {
      clearTimeout(start)
      clearTimeout(stop)
    }
  }, [answered, lastResult, calm])

  return (
    <div
      className={`stage${shaking ? ' shaking' : ''}`}
      data-fear={survived ? 0 : fear}
      data-visual={visual}
      data-trend={trend}
      data-calm={String(calm)}
      data-end={survived ? 'dawn' : undefined}
    >
      {/* Bottom layer: all four images stay mounted; only opacity changes. */}
      {IMAGES.map((img, level) => (
        <img
          key={img.name}
          className="corridor-img"
          data-level={level}
          src={`${import.meta.env.BASE_URL}images/${img.name}`}
          alt={level === visual ? img.alt : ''}
          aria-hidden={level !== visual}
        />
      ))}

      {/* Overlays, bottom to top. */}
      <div className="darkness" aria-hidden="true" />
      <div className="flicker" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
      <div className="dawn-glow" aria-hidden="true" />

      {/* One-shot effects, remounted per answer by their key. */}
      {answered > 0 && lastResult === 'correct' && (
        <div key={`wash-${answered}`} className="fx fx-wash" aria-hidden="true" />
      )}
      {answered > 0 && (lastResult === 'wrong' || lastResult === 'timeout') && (
        <div key={`dip-${answered}`} className="fx fx-dip" aria-hidden="true" />
      )}

      {/* Lunge layer: empty for now; the end screens (task 12) render over it. */}
      <div className="lunge" aria-hidden="true" />

      {/* The lower third is reserved for the question card (task 8). */}
      <div className="stage-lower" aria-hidden="true" />
    </div>
  )
}

export default Corridor
