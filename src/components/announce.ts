// Pure wording for the aria-live announcer. No React, no DOM.
// The phrasing follows .kiro/steering/design-system.md.

import type { Fear, Night, Result, Status } from '../game/types'

const NIGHT_LABELS: Record<Night, string> = { 1: 'I', 2: 'II' }

/** Announced when a night starts. Fear always begins at 1 of 4. */
export function nightStartAnnouncement(night: Night): string {
  return `Night ${NIGHT_LABELS[night]} begins. Fear level 1 of 4.`
}

/** Announced after every answer: the result plus the fear level. */
export function answerAnnouncement(result: Result, fear: Fear): string {
  const fearLine = `Fear level ${fear} of 4.`
  switch (result) {
    case 'correct':
      return fear > 0
        ? `Correct. ${fearLine} The ghost recedes.`
        : `Correct. ${fearLine} The corridor is calm.`
    case 'cross':
      return `The cross shatters. It was enough. This time. ${fearLine}`
    case 'timeout':
      return `Time is up. Incorrect. ${fearLine} The ghost is closer.`
    default:
      return `Incorrect. ${fearLine} The ghost is closer.`
  }
}

/** Announced when the night ends, before the end screen takes over. */
export function endAnnouncement(
  status: Extract<Status, 'survived' | 'possessed'>,
  night: Night | null,
  correctCount = 0,
  total = 0,
): string {
  if (status === 'survived') {
    const label = night !== null ? NIGHT_LABELS[night] : ''
    return `Dawn. You survived Night ${label}. ${correctCount} of ${total} correct.`
  }
  return 'It has you. Missed questions will return.'
}
