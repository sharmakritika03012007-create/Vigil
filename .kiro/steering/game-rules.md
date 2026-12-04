---
inclusion: always
---

# Vigil: game rules

The single source of truth for game logic. The UI reads state and never decides rules. All logic lives in `src/game`, is pure, and never imports React.

## State
- `fear`: integer from 0 to 4
- `crossHeld`: boolean
- `streak`: consecutive correct answers
- `queue`: ordered question ids for the night; `index`: current position
- `missed`: ids answered wrong this night
- `status`: `menu` | `question` | `feedback` | `survived` | `possessed`

## Fear levels
0 safe, 1 uneasy (the start), 2 threatened, 3 critical, 4 possessed (night over).

## Transitions
- Start night: `fear = 1`, `crossHeld = false`, `streak = 0`, `status = question`.
- Correct answer: `fear = max(0, fear - 1)` and `streak + 1`. When the streak reaches a multiple of 3 and no cross is held, `crossHeld = true`.
- Wrong answer or timeout: `streak = 0` and the id is added to `missed`. If `crossHeld`, the cross is consumed and fear is unchanged. Otherwise `fear = min(4, fear + 1)`.
- `fear` reaches 4: `status = possessed` immediately.
- Last question answered with `fear < 4`: `status = survived`.
- The cross is absorbed automatically. At most one cross is held at a time.

## Timer
25 seconds per question. A timeout counts as a wrong answer. Demo mode uses 8 seconds. The timer pauses during feedback.

## Questions per night
- 6 core questions plus up to 2 haunted ones.
- Haunted questions are ids missed in earlier nights, stored in localStorage key `vigil.haunted`. Insert them at random positions, never first.
- Answering a haunted question correctly removes it from `vigil.haunted`. Answering it wrong keeps it.
- Retrying a night after being possessed reuses the same core questions.
- Haunted insertion takes a random-number function as an argument so tests can control it.

## Answer checking
`checkAnswer(question, input)` is a pure function that returns a boolean.
- Choice: the selected index equals `answerIndex`.
- Numeric: `Math.abs(input - answer) <= tolerance` (default 0). Trim whitespace, accept "," or "." as the decimal mark, ignore a leading "+". Non-numeric input is simply wrong, never an error.

## Actions
`START_NIGHT { night, haunted, rng }`, `ANSWER { correct, timedOut }`, `CONTINUE`, `RESET`.

## Invariants (write property-based tests for these)
1. `fear` is always an integer between 0 and 4.
2. A correct answer never increases `fear`.
3. A wrong answer while a cross is held leaves `fear` unchanged and clears the cross.
4. At most one cross is held at any time.
5. `status` is `possessed` if and only if `fear` is 4.
6. `survived` implies every question was answered and `fear < 4`.
7. The reducer is pure: the same state and action always give the same result.
8. `vigil.haunted` only ever contains ids that exist in `questions.json`.
