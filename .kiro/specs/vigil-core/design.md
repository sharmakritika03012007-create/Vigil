# Design: Vigil core game

## Overview

Vigil is a client-only React app. All rules live in a pure reducer in `src/game`. The UI reads state, dispatches actions, and expresses fear purely through data attributes that CSS turns into images, overlays and motion. There is no backend.

Authoritative inputs: `product.md`, `game-rules.md`, `design-system.md`, `content-rules.md`, `structure.md`, `tech.md`.

## Architecture

```mermaid
flowchart LR
  Q[questions.json] --> L[loadQuestions: validate]
  L --> App
  S[settings store] --> App
  T[useQuestionTimer] -->|expire| App
  App -->|dispatch| R[gameReducer]
  R --> St[GameState]
  St --> C[Corridor]
  St --> H[Hud]
  St --> QC[QuestionCard / FeedbackPanel]
  St --> E[EndScreen]
  St -->|night ended| P[haunt.ts: vigil.haunted]
```

## Module map

| Module | Responsibility |
|---|---|
| `src/game/types.ts` | `Question`, `GameState`, `Action`, `Fear`, `Status`, `Result`, `Settings` |
| `src/game/rules.ts` | constants, `checkAnswer`, `buildQueue` |
| `src/game/reducer.ts` | `gameReducer`, `initialState` |
| `src/game/questions.ts` | `loadQuestions(raw)`: validate and filter |
| `src/game/storage.ts` | `safeGet`, `safeSet`: localStorage in try/catch with in-memory fallback |
| `src/game/haunt.ts` | `loadHaunted`, `saveHaunted`, `applyNightResult` |
| `src/game/settings.ts` | `loadSettings`, `saveSettings`, calm default from `prefers-reduced-motion` |
| `src/game/voice.ts` | ghost lines; `pickLine(kind, n)` rotates by index so tests are deterministic |
| `src/game/useQuestionTimer.ts` | countdown hook |
| `src/components/*` | presentational components listed below |
| `src/App.tsx` | owns the reducer, settings and screen switching |

## Data models

```ts
export type Fear = 0 | 1 | 2 | 3 | 4;
export type Status = 'menu' | 'question' | 'feedback' | 'survived' | 'possessed';
export type Result = 'correct' | 'wrong' | 'timeout' | 'cross'; // 'cross' = wrong or timeout absorbed

export interface Question {            // schema as in content-rules.md
  id: string; night: 1 | 2; topic: string; type: 'choice' | 'numeric';
  prompt: string; options?: string[]; answerIndex?: number;
  answer?: number; tolerance?: number; explanation: string;
}

export interface GameState {
  status: Status;
  night: 1 | 2 | null;
  queue: string[];            // question ids in play order
  hauntedInQueue: string[];   // subset of queue that are haunted
  index: number;              // position in queue
  answered: number;           // answers given so far (drives the dawn bar)
  correctCount: number;
  fear: Fear;
  crossHeld: boolean;
  streak: number;
  missed: string[];           // wrong or timed out this night
  cleared: string[];          // haunted ids answered correctly this night
  last: { result: Result; questionId: string } | null; // answered + last.questionId re-trigger animations
}

export interface Settings { calm: boolean; sound: boolean; demo: boolean; }

export type Action =
  | { type: 'START_NIGHT'; night: 1 | 2; questions: Question[]; haunted: string[]; rng: () => number }
  | { type: 'ANSWER'; correct: boolean; timedOut?: boolean }
  | { type: 'CONTINUE' }
  | { type: 'RESET' };
```

## Game logic

### Constants (`rules.ts`)
`START_FEAR = 1`, `MAX_FEAR = 4`, `CROSS_STREAK = 3`, `MAX_HAUNTED = 2`, `QUESTION_SECONDS = 120`, `DEMO_QUESTION_SECONDS = 8`.
These must match `game-rules.md`. If the steering changes, change the constants and nothing else.

### `checkAnswer(question, input): boolean`
Choice: `input` is the chosen index and must equal `answerIndex`. Numeric: trim, replace "," with ".", strip a leading "+", parse; non-finite or empty is false; otherwise `Math.abs(value - answer) <= (tolerance ?? 0)`. It never throws.

### `buildQueue(night, questions, haunted, rng): { queue, hauntedInQueue }`
1. Core = questions of that night, in file order.
2. Candidates = unique ids in `haunted` that exist in `questions` and are not in core.
3. Shuffle candidates with `rng`, take up to `MAX_HAUNTED`.
4. Insert each at a random index from 1 to the current length (never 0).

### Reducer transitions

| Action (in status) | Effect |
|---|---|
| `START_NIGHT` | build queue; if empty, return state unchanged. Else `status = question`, `fear = 1`, `crossHeld = false`, `streak = 0`, `index = 0`, `answered = 0`, counters cleared |
| `ANSWER` (question), correct | `fear = max(0, fear - 1)`; `streak + 1`; if `streak % 3 === 0` and no cross, `crossHeld = true`; `correctCount + 1`; if the id is haunted, add to `cleared`; `last.result = correct` |
| `ANSWER` (question), wrong or timeout, cross held | `crossHeld = false`; fear unchanged; `streak = 0`; add id to `missed`; `last.result = cross` |
| `ANSWER` (question), wrong or timeout, no cross | `fear = min(4, fear + 1)`; `streak = 0`; add id to `missed`; `last.result = wrong` or `timeout` |
| after any `ANSWER` | `answered + 1`; if `fear === 4` then `status = possessed`; else if it was the last question then `status = survived`; else `status = feedback` |
| `CONTINUE` (feedback) | `index + 1`, `status = question` |
| `RESET` | `initialState` |

`ANSWER` is ignored unless `status === 'question'`, and `CONTINUE` is ignored unless `status === 'feedback'`. Terminal states are immediate (per `game-rules.md`), so the explanation of the final question is shown on the end screen.

## Persistence

- `haunt.ts`: key `vigil.haunted` holds a JSON array of ids. `loadHaunted(validIds)` drops unknown ids and returns `[]` on any parse error. `applyNightResult(prev, missed, cleared, validIds) = ((prev ∪ missed) − cleared) ∩ validIds`, a pure function. `App` calls it once when a night reaches `survived` or `possessed`, then `saveHaunted`.
- `settings.ts`: key `vigil.settings` holds `{calm, sound, demo}`. With nothing saved, `calm` defaults to `matchMedia('(prefers-reduced-motion: reduce)').matches`.
- `storage.ts` wraps both in try/catch and falls back to a `Map` so private-mode browsers never crash.

## Timer

`useQuestionTimer({ seconds, running, resetKey, onExpire })` returns `secondsLeft`. It ticks every 100 ms from a `Date.now()` deadline, so it is correct after tab throttling. `running` is true only while `status === 'question'`; it pauses otherwise and resets when `resetKey` (the question index) changes. `onExpire` fires once, and `App` dispatches `ANSWER { correct: false, timedOut: true }`.

## Components

| Component | Props | Notes |
|---|---|---|
| `NightSelect` | `counts`, `onStart(night)`, `onOpenSettings` | disables a night with 0 core questions |
| `Corridor` | `fear`, `answered`, `lastResult`, `calm` | four stacked `<img>`; sets stage data attributes; no logic |
| `Hud` | `nightLabel`, `answered`, `total`, `crossHeld`, `onOpenSettings` | dawn bar and cross indicator |
| `QuestionCard` | `question`, `haunted`, `secondsLeft`, `secondsTotal`, `onSubmit(input)` | keys 1 to 4, Enter, autofocus numeric |
| `FeedbackPanel` | `question`, `result`, `onContinue` | result line, ghost line, explanation |
| `EndScreen` | `status`, `night`, `stats`, `lastQuestion`, `onRetry`, `onNext`, `onMenu` | lunge, dawn, summary |
| `SettingsPanel` | `settings`, `onChange`, `onClose` | calm, sound, demo; Escape closes |
| `Announcer` (in `App`) | `message` | `aria-live="polite"`, visually hidden |

Screen flow: `NightSelect` to the night view (`Corridor` + `Hud` + `QuestionCard` or `FeedbackPanel`) to `EndScreen`.

## Visual system implementation

The `Corridor` root is `<div class="stage" data-fear data-visual data-trend data-calm>`:
- `data-fear`: 0 to 4, the real fear.
- `data-visual`: `min(fear, 3)`, which selects the image.
- `data-trend`: `up`, `down` or `none`, derived by comparing fear with its previous value; picks the crossfade duration (450 ms up, 600 ms down).
- `data-calm`: `true` or `false`.

CSS custom properties are set per level in `corridor.css`:

| `data-fear` | `--darkness` | `--vignette` | `--flicker-period` |
|---|---|---|---|
| 0 | 0 | 0.15 | none |
| 1 | 0.05 | 0.30 | 10s |
| 2 | 0.12 | 0.45 | 5s |
| 3 and 4 | 0.20 | 0.60 | 2.2s |

- Each `<img class="corridor-img" data-level="N">` has opacity 0, and opacity 1 when `.stage[data-visual="N"]`. Transitions use the duration chosen by `data-trend`.
- A `.flicker` layer runs a keyframe dip (opacity to 0.78 for 90 ms, back over 160 ms) once per `--flicker-period`. Minimum period 2.2 s means at most one flash per 2 seconds, well under 3 per second.
- One-shot effects (wrong-answer dip and shake, right-answer wash) are separate elements keyed by `answered`, so React remounts them and the CSS animation restarts on each answer. `result` picks which one is rendered.
- `[data-calm="true"]` sets `animation: none` on flicker, shake and dip, and sets the lunge to an 800 ms opacity fade.
- Colours come only from `tokens.css`. `scripts/check-tokens.mjs` enforces this.

Image alt text, by level: "An empty, lit corridor", "A hooded figure far down the dim corridor", "The hooded figure halfway down the corridor", "The hooded figure right beside you". Only the active image is exposed to assistive tech; the others are `aria-hidden`.

## Audio (optional)

A `useAmbient(enabled)` hook plays a looping hum and a heartbeat whose playback rate rises with fear. It starts only after a user gesture, is off by default, and is skipped entirely in calm mode. Files are our own or CC0 and credited in `CREDITS.md`. This is the first feature to cut.

## Error handling

- Invalid question: skipped with `console.warn("Skipping invalid question <id>")`.
- A night with no valid core questions: its button is disabled.
- Storage errors: swallowed and replaced by in-memory storage.
- Image load failure: the stage background stays `--void` and the game remains playable.

## Correctness properties

Write these as fast-check property tests. Arbitrary inputs are sequences of `ANSWER` and `CONTINUE` actions on a started night.

### Property 1: Fear stays in range
_For any_ sequence of actions, `fear` is an integer from 0 to 4 after every step.
**Validates: Requirements 3.1, 3.2, 3.3**

### Property 2: A correct answer never raises fear
_For any_ state in `question` status, answering correctly leaves `fear` equal or lower.
**Validates: Requirements 3.1**

### Property 3: The cross absorbs exactly one wrong answer
_For any_ state with `crossHeld`, a wrong or timed-out answer leaves `fear` unchanged and sets `crossHeld` to false.
**Validates: Requirements 3.3, 4.2**

### Property 4: At most one cross
_For any_ sequence of actions, `crossHeld` is a boolean and a cross is only granted when none is held.
**Validates: Requirements 4.1**

### Property 5: Cross is granted on every third correct in a row
_For any_ run of correct answers starting with `streak` 0 and no cross, a cross is held after the third answer.
**Validates: Requirements 4.1, 4.2**

### Property 6: Possessed if and only if fear is 4
_For any_ reachable state, `status === 'possessed'` exactly when `fear === 4`.
**Validates: Requirements 3.4**

### Property 7: Survived means finished and safe
_For any_ reachable state with `status === 'survived'`, `answered === queue.length` and `fear < 4`.
**Validates: Requirements 3.5**

### Property 8: The reducer is deterministic
_For any_ state and action (with the same `rng` results), two calls return deeply equal states and the input state is not mutated.
**Validates: Requirements 3.1 to 3.5**

### Property 9: Queue building respects the rules
_For any_ question set, haunted list and `rng`, the queue contains every core id exactly once, at most 2 haunted ids, no haunted id from the core set, no duplicates, and a core question first.
**Validates: Requirements 9.2**

### Property 10: Haunted update is a set operation
_For any_ `prev`, `missed`, `cleared` and valid id set, the result equals `((prev ∪ missed) − cleared) ∩ valid` and contains only valid ids.
**Validates: Requirements 9.1, 9.4**

### Property 11: Answer checking is total
_For any_ string input, `checkAnswer` returns a boolean and never throws; numeric inputs with surrounding spaces, a leading "+" or a comma decimal mark are accepted when numerically correct.
**Validates: Requirements 2.6**

## Testing strategy

- Property-based tests (fast-check) for Properties 1 to 11, beside the code they test.
- Example tests for three scripted nights: survive with all correct, get possessed by wrong answers, and use the cross.
- No UI tests. The `scripts/validate-questions.mjs` and `scripts/check-tokens.mjs` guards run from hooks, and a manual run-through with demo mode covers the visuals.

## Design decisions

1. **Pure reducer with an injected `rng`.** Makes every rule testable and the haunted queue reproducible.
2. **Visuals driven by data attributes and CSS.** One fear number controls everything, so the art, overlay and flicker cannot drift out of sync.
3. **All four images stay mounted.** Crossfades never wait for a network load.
4. **Terminal states are immediate.** Matches `game-rules.md`; the end screen carries the last explanation.
5. **Plain Unicode maths.** No LaTeX library, so the bundle stays small and the fonts stay consistent.
6. **Audio is optional and last.** Calm mode and the demo video do not depend on it.
