// Pure type definitions for the Vigil game. `src/game` never imports React.

/** How close the ghost is. 4 means the night is lost. */
export type Fear = 0 | 1 | 2 | 3 | 4

/** Which screen the player is on. */
export type Status = 'menu' | 'question' | 'feedback' | 'survived' | 'possessed'

/** The two playable nights. */
export type Night = 1 | 2

/**
 * How an answer resolved.
 * 'cross' means the answer was wrong or a timeout, but the held cross absorbed it.
 */
export type Result = 'correct' | 'wrong' | 'timeout' | 'cross'

/** A question as it appears in `src/data/questions.json` (see content-rules.md). */
export interface Question {
  id: string
  night: Night
  topic: string
  type: 'choice' | 'numeric'
  prompt: string
  /** choice only: exactly 4 options. */
  options?: string[]
  /** choice only: index of the correct option, 0 to 3. */
  answerIndex?: number
  /** numeric only: the expected value. */
  answer?: number
  /** numeric only: allowed absolute error, default 0. */
  tolerance?: number
  explanation: string
}

/** The complete game state, owned by the reducer in App. */
export interface GameState {
  status: Status
  night: Night | null
  /** Question ids in play order (core plus haunted). */
  queue: string[]
  /** Subset of `queue` that are haunted revisions. */
  hauntedInQueue: string[]
  /** Position in the queue of the question currently shown. */
  index: number
  /** Answers given so far; drives the dawn bar. */
  answered: number
  correctCount: number
  fear: Fear
  crossHeld: boolean
  /** Consecutive correct answers. */
  streak: number
  /** Ids answered wrongly (or timed out) this night. */
  missed: string[]
  /** Haunted ids answered correctly this night. */
  cleared: string[]
  /** The result of the most recent answer, with its question id. */
  last: { result: Result; questionId: string } | null
}

/**
 * Start a night. `questions` is the full validated question list;
 * `haunted` are the ids persisted in vigil.haunted;
 * `rng` is injected so tests can control randomised insertion.
 */
export interface StartNightAction {
  type: 'START_NIGHT'
  night: Night
  questions: Question[]
  haunted: string[]
  rng: () => number
}

export interface AnswerAction {
  type: 'ANSWER'
  correct: boolean
  timedOut?: boolean
}

export type Action =
  | StartNightAction
  | AnswerAction
  | { type: 'CONTINUE' }
  | { type: 'RESET' }
