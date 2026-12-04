import { useCallback, useReducer, useState } from 'react'
import questionsJson from './data/questions.json'
import { Corridor } from './components/Corridor'
import { EndScreen } from './components/EndScreen'
import { FeedbackPanel } from './components/FeedbackPanel'
import { Hud } from './components/Hud'
import { NightSelect } from './components/NightSelect'
import { QuestionCard } from './components/QuestionCard'
import {
  answerAnnouncement,
  endAnnouncement,
  nightStartAnnouncement,
} from './components/announce'
import { gameReducer, initialState } from './game/reducer'
import { checkAnswer } from './game/rules'
import type { Night, Question } from './game/types'

// The question pool, in file order. The JSON is structurally validated by
// npm run validate:questions; the cast only narrows the night literal.
const QUESTIONS = questionsJson as Question[]
const BY_ID = new Map(QUESTIONS.map((q) => [q.id, q] as const))
const AVAILABLE: Record<Night, boolean> = {
  1: QUESTIONS.some((q) => q.night === 1),
  2: QUESTIONS.some((q) => q.night === 2),
}

/**
 * The root of the playable loop: menu -> night (corridor, HUD, question,
 * feedback) -> end placeholder. Components read state and dispatch; every
 * rule lives in src/game.
 */
function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState)
  // Bumped on every START_NIGHT so a retry of the same night remounts
  // the question card (the question ids alone would not change).
  const [runId, setRunId] = useState(0)

  // Calm mode this session: on only when the OS asks for reduced motion.
  // Computed once; a live listener arrives with the settings panel task.
  const calm =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const currentId = state.queue[state.index]
  const currentQuestion = currentId !== undefined ? BY_ID.get(currentId) : undefined

  // The final question answered this night; its explanation is shown on
  // the survived end screen. On survival every question was answered.
  const lastQuestion =
    state.status === 'survived' && state.queue.length > 0
      ? BY_ID.get(state.queue[state.queue.length - 1]) ?? null
      : null

  const startNight = useCallback((night: Night) => {
    dispatch({
      type: 'START_NIGHT',
      night,
      questions: QUESTIONS,
      haunted: [],
      rng: Math.random,
    })
    setRunId((n) => n + 1)
  }, [])

  // After surviving Night I, "Next night" moves on to Night II.
  const handleNextNight = useCallback(() => startNight(2), [startNight])

  // The card collects the raw answer; rules decide correctness.
  const handleSubmit = useCallback(
    (input: string | number) => {
      if (currentQuestion === undefined) return
      const correct = checkAnswer(currentQuestion, input)
      dispatch({ type: 'ANSWER', correct, timedOut: false })
    },
    [currentQuestion],
  )

  // The polite announcer: night start, every answer, and the night end.
  // Purely derived from state, so it only changes when the game does.
  const announcement = (() => {
    if (state.status === 'survived' || state.status === 'possessed') {
      return endAnnouncement(
        state.status,
        state.night,
        state.correctCount,
        state.queue.length,
      )
    }
    if (
      state.status === 'question' &&
      state.index === 0 &&
      state.answered === 0 &&
      state.night !== null
    ) {
      return nightStartAnnouncement(state.night)
    }
    if (state.last !== null) {
      return answerAnnouncement(state.last.result, state.fear)
    }
    return ''
  })()

  const inNight =
    (state.status === 'question' || state.status === 'feedback') &&
    state.night !== null &&
    currentQuestion !== undefined

  return (
    <>
      <Corridor
        fear={state.status === 'menu' ? 0 : state.fear}
        answered={state.answered}
        lastResult={state.last?.result ?? null}
        calm={calm}
        survived={state.status === 'survived'}
      />

      {state.status === 'menu' && (
        <NightSelect available={AVAILABLE} onStart={startNight} />
      )}

      {inNight && (
        <>
          <Hud
            night={state.night as 1 | 2}
            answered={state.answered}
            total={state.queue.length}
            crossHeld={state.crossHeld}
            crossUsed={state.last?.result === 'cross' && state.status === 'feedback'}
            onOpenSettings={() => {
              // SettingsPanel is out of scope this session; the button
              // stays in the tab order but does nothing yet.
            }}
          />

          {state.status === 'question' ? (
            <QuestionCard
              key={`${runId}:${currentQuestion.id}`}
              question={currentQuestion}
              locked={false}
              result={null}
              onSubmit={handleSubmit}
            />
          ) : (
            <FeedbackPanel
              question={currentQuestion}
              result={state.last?.result ?? 'wrong'}
              timedOut={state.last?.result === 'timeout'}
              crossUsed={state.last?.result === 'cross'}
              onContinue={() => dispatch({ type: 'CONTINUE' })}
            />
          )}
        </>
      )}

      {(state.status === 'survived' || state.status === 'possessed') && (
        <EndScreen
          status={state.status}
          night={state.night}
          correctCount={state.correctCount}
          total={state.queue.length}
          cleared={state.cleared}
          lastQuestion={lastQuestion}
          calm={calm}
          canNextNight={AVAILABLE[2]}
          onRetry={() => state.night !== null && startNight(state.night)}
          onMenu={() => dispatch({ type: 'RESET' })}
          onNextNight={handleNextNight}
        />
      )}

      <div className="announcer" role="status" aria-live="polite">
        {announcement}
      </div>
    </>
  )
}

export default App
