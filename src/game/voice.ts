// The ghost's voice. Pure TypeScript; `src/game` never imports React.
// The lines are fixed by .kiro/steering/design-system.md. Never invent others.

/** Every line the ghost can say, keyed by what just happened. */
export const GHOST_LINES = {
  correct: ['The light steadies.', 'It hesitates.', 'Keep going.'],
  wrong: ['It moves closer.', 'The lights shudder.', 'Do not look away.'],
  cross: ['The cross shatters. It was enough. This time.'],
  timeout: ["You hesitated. It didn't."],
  haunted: ['This one remembers you.'],
} as const

/** The kinds of moment a ghost line exists for. */
export type GhostKind = keyof typeof GHOST_LINES

/**
 * Pick the ghost's line for a moment. `rng` is injected (like buildQueue's)
 * so tests can pin the choice; it must return a number in [0, 1).
 */
export function ghostLine(kind: GhostKind, rng: () => number): string {
  const lines = GHOST_LINES[kind]
  // Clamp so an out-of-range rng can never index past the array.
  const raw = Math.floor(rng() * lines.length)
  const index = Math.min(lines.length - 1, Math.max(0, raw))
  return lines[index]
}

/** All lines for a kind, for callers that want the full set (e.g. haunted tag). */
export function linesFor(kind: GhostKind): readonly string[] {
  return GHOST_LINES[kind]
}
