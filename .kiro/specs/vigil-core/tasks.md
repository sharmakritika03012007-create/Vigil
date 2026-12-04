# Implementation Plan

Priorities: **P0** is the playable demo and must be finished first. **P1** is polish that makes it memorable. **P2** is optional and the first thing to cut. After finishing each task, append one line to `KIRO_NOTES.md` as the steering requires.

- [x] 1. Project setup and tooling (P0)
  - Scaffold Vite + React + TypeScript in the repo root without removing `.kiro`, `LICENSE` or `README.md`.
  - Install `vitest` and `fast-check`; keep the dependency list as in `tech.md`.
  - Add npm scripts: `dev`, `build`, `test` (`vitest run`), `lint`, `validate:questions` (`node scripts/validate-questions.mjs`), `check:tokens` (`node scripts/check-tokens.mjs`).
  - Create the folders from `structure.md`. Put `questions.json` in `src/data/`.
  - Create `src/styles/tokens.css` from the colour table in `design-system.md`, plus `base.css` with fonts (Cormorant Garamond, Inter, with fallbacks) and a visually-hidden helper class.
  - Place the four corridor WebP files in `public/images/` as `corridor-0-safe`, `corridor-1-far`, `corridor-2-mid`, `corridor-3-close`.
  - Create `KIRO_NOTES.md`, `CREDITS.md` and a README skeleton. Confirm `.kiro` is not in `.gitignore`.
  - Confirm both hooks from `.kiro/hooks/vigil-guards.json` appear in Kiro's Hooks panel, and run `npm run validate:questions` and `npm run check:tokens` once by hand.
  - _Requirements: 12.2, 12.3, 12.4_

- [ ] 2. Game types, constants and answer checking (P0)
  - [x] 2.1 Implement `types.ts` and `rules.ts`
    - Define the types from the design, the constants, and `checkAnswer`.
    - _Requirements: 2.3, 2.6_
  - [~] 2.2 Write property tests for `checkAnswer`
    - Property 11. Include comma decimals, spaces, a leading "+", empty and non-numeric strings.
    - _Requirements: 2.6_

- [ ] 3. Questions, storage and haunted logic (P0)
  - [~] 3.1 Implement `questions.ts` (`loadQuestions`)
    - Validate against the schema, skip invalid questions with a console warning naming the id.
    - _Requirements: 12.1_
  - [~] 3.2 Implement `storage.ts`, `haunt.ts` and `settings.ts`
    - Safe localStorage with a `Map` fallback; `applyNightResult` pure; calm default from `prefers-reduced-motion`.
    - _Requirements: 9.1, 9.4, 9.5, 10.1, 10.2_
  - [~] 3.3 Implement `buildQueue` in `rules.ts`
    - Core in file order, up to 2 haunted from the other night, inserted at random positions except first, `rng` injected.
    - _Requirements: 9.2_
  - [~] 3.4 Write property tests for queue building and the haunted update
    - Properties 9 and 10.
    - _Requirements: 9.1, 9.2, 9.4_

- [ ] 4. Game reducer (P0)
  - [x] 4.1 Implement `reducer.ts` and `initialState`
    - Follow the transition table in the design exactly. Ignore invalid actions for the current status.
    - _Requirements: 1.2, 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2_
  - [x] 4.2 Write property tests for the reducer
    - Properties 1 to 8, using arbitrary sequences of `ANSWER` and `CONTINUE`.
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2_
  - [~] 4.3 Write example tests for three scripted nights
    - All correct (survived), all wrong (possessed at the third wrong), and a night where the cross absorbs one wrong answer.
    - _Requirements: 3.3, 3.4, 3.5, 4.1_

- [x] 5. Checkpoint: run `npm run build`, `npm run test` and `npm run validate:questions`. Fix anything failing before moving on. (P0)

- [x] 6. Corridor and visual system (P0)
  - Build `Corridor` with four stacked images, preload on mount, and the `data-fear`, `data-visual`, `data-trend` and `data-calm` attributes.
  - Write `corridor.css` with the fear table, crossfade durations, the flicker layer, the keyed one-shot dip, shake and wash effects, and the calm-mode overrides. Colours from tokens only.
  - Render a stage that is a centred portrait column on desktop and full-screen on mobile, with the question area on the lower third.
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 10.3, 12.4_

- [x] 7. HUD (P0)
  - Build `Hud` with the night label, "answered / total", the dawn bar, the cross indicator (dim or glowing) and the settings button.
  - _Requirements: 4.3, 7.1, 7.2_

- [x] 8. Question card and feedback (P0)
  - [x] 8.1 Build `QuestionCard`
    - Choice buttons with keys 1 to 4, numeric input with autofocus and Enter, countdown bar, 48 px targets.
    - _Requirements: 2.1, 2.2, 2.3, 11.1, 11.4_
  - [x] 8.2 Build `FeedbackPanel` and `voice.ts`
    - Result word plus icon, correct answer when wrong, explanation, ghost line from `voice.ts`, auto-focused Continue.
    - _Requirements: 2.4, 2.5, 4.4, 5.2_

- [~] 9. Timer (P0)
  - Implement `useQuestionTimer` with a deadline-based clock, pause outside `question`, reset on question change, single expiry; wire the `ANSWER` timeout dispatch in `App`.
  - Add the last-5-seconds colour change and scale pulse.
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 10. App wiring (P0)
  - Build `App` with the reducer, settings, screen switching and `NightSelect`; call `applyNightResult` and `saveHaunted` once when a night ends; add the `aria-live` announcer with the fear-level message.
  - Disable a night's button when it has no core questions.
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 9.1, 11.2_

- [~] 11. Checkpoint: play a full night in the browser at 360 px and 1440 px, with demo mode on. Run build, test, `check:tokens`. (P0)

- [x] 12. End screens (P1)
  - Build `EndScreen`: the possessed lunge (scale 1 to 1.35 over 400 ms, then black), calm-mode 800 ms fade, "It has you.", the survived dawn gradient with summary, last-question explanation, Try again, Replay, Next night, Menu.
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

- [~] 13. Haunted question styling (P1)
  - Add the HAUNTED tag, the static glitch shadow, the one-second glitch on appearance (off in calm mode) and the line "This one remembers you."
  - _Requirements: 9.3_

- [~] 14. Settings panel (P1)
  - Build `SettingsPanel` with calm, sound and demo toggles, persisted; Escape closes; focus is trapped while open.
  - _Requirements: 10.1, 10.3, 11.1_

- [~] 15. Accessibility pass (P1)
  - Check keyboard-only play of a whole night, focus order, contrast of every text colour against its background, alt text and `aria-hidden` on inactive images.
  - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

- [ ]* 16. Ambient audio (P2)
  - Implement `useAmbient` as described in the design. Off by default, only after a user gesture, skipped in calm mode. Own or CC0 audio credited in `CREDITS.md`.
  - _Requirements: 10.3, 10.4_

- [~] 17. Ship (P0)
  - Run build, test, `validate:questions` and `check:tokens` and fix everything.
  - Deploy to Vercel and confirm the live URL works with no login, on mobile and desktop.
  - Finish the README: install, run, test, deploy, the live URL, a pointer to `KIRO_NOTES.md`, a note that the corridor art is AI-generated during the submission period, and a note that the questions are adapted from past JEE Main papers.
  - _Requirements: 12.1, 12.3_

## If time runs short, cut in this order

Task 16, then 13, then 14 (keep calm mode as a fixed default), then 12 (keep a simple end screen). Never cut tasks 1 to 11 or 17.
