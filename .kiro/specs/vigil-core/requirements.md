# Requirements: Vigil core game

## Introduction

Vigil is a first-person haunted-corridor maths game. A ghost, the Examiner, quizzes the player through a night of questions. Wrong answers darken the corridor and bring the ghost closer. Right answers bring the light back and push it away. This spec covers the whole playable app: night selection, questions, the fear system, corridor visuals, the timer, end states, haunted revisions, settings and accessibility.

The steering files `product.md`, `game-rules.md` and `design-system.md` are authoritative for scope, rules and visuals. Where this spec quotes a number, the steering value wins.

## Glossary

- **Night**: one play session over one set of questions (Night I or Night II).
- **Core question**: a question whose `night` field equals the chosen night.
- **Haunted question**: a question from the other night that the player previously answered wrongly, replayed to revise it. Tracked in localStorage under `vigil.haunted`.
- **Fear**: an integer from 0 to 4 for how close the ghost is. 4 means possessed.
- **Cross**: a one-use shield earned by answering three questions in a row correctly.
- **Streak**: the number of consecutive correct answers.
- **Calm mode**: a setting that removes flashing, shaking and the jumpscare.
- **Demo mode**: a setting that shortens the per-question timer so the demo video can show every outcome quickly.

## Requirements

### Requirement 1: Choose and start a night

**User Story:** As a student, I want to pick a night and start straight away, so that I can practise without any setup.

#### Acceptance Criteria

1. WHEN the app loads THEN the system SHALL show a title screen with one button per night and a settings control.
2. WHEN the player chooses a night THEN the system SHALL start that night with fear 1, no cross, streak 0 and the first question shown.
3. The system SHALL allow either night to be chosen at any time, with no locking and no accounts.
4. IF a night has no core questions THEN the system SHALL disable that night's button.

### Requirement 2: Answer questions

**User Story:** As a student, I want to answer maths questions quickly and see why I was right or wrong, so that I learn from each one.

#### Acceptance Criteria

1. WHEN a choice question is shown THEN the system SHALL display its four options as buttons that can be chosen by click, tap, or the keys 1 to 4.
2. WHEN a numeric question is shown THEN the system SHALL display an auto-focused input and submit on Enter.
3. WHEN the player submits an answer THEN the system SHALL check it with `checkAnswer` and dispatch the result to the game reducer.
4. WHEN an answer has been given and the night is not over THEN the system SHALL show a feedback panel with the word and icon for correct or incorrect, the correct answer if the player was wrong, the explanation, a ghost line and a Continue button that has focus.
5. WHEN the player activates Continue THEN the system SHALL show the next question.
6. IF the numeric input is empty, not a number, or uses a comma as the decimal mark THEN the system SHALL treat empty or non-numeric input as wrong without throwing an error, and SHALL accept a comma as a decimal mark.

### Requirement 3: Fear system

**User Story:** As a student, I want my answers to change how threatened I feel, so that every question has stakes.

#### Acceptance Criteria

1. WHEN the player answers correctly THEN the system SHALL decrease fear by 1, to a minimum of 0.
2. WHEN the player answers wrongly or times out and no cross is held THEN the system SHALL increase fear by 1, to a maximum of 4.
3. WHEN the player answers wrongly or times out and a cross is held THEN the system SHALL consume the cross and leave fear unchanged.
4. WHEN fear reaches 4 THEN the system SHALL end the night immediately as possessed.
5. WHEN the last question is answered and fear is below 4 THEN the system SHALL end the night as survived.

### Requirement 4: Exorcism cross

**User Story:** As a student, I want a reward for a good streak, so that doing well feels protective.

#### Acceptance Criteria

1. WHEN the streak reaches a multiple of 3 and no cross is held THEN the system SHALL grant a cross.
2. WHEN the player answers wrongly or times out THEN the system SHALL reset the streak to 0.
3. WHILE a cross is held THEN the HUD SHALL show the cross glowing, and otherwise SHALL show it dim.
4. WHEN a cross is consumed THEN the system SHALL play the shatter animation and show the line "The cross shatters. It was enough. This time."

### Requirement 5: Question timer

**User Story:** As a student, I want a time limit on each question, so that hesitation has a cost.

#### Acceptance Criteria

1. WHILE a question is showing THEN the system SHALL count down from `QUESTION_SECONDS`, and SHALL pause the countdown during feedback, menus and end screens.
2. WHEN the countdown reaches zero THEN the system SHALL treat the question as answered wrongly with a timeout and show the line "You hesitated. It didn't."
3. WHILE demo mode is on THEN the system SHALL use `DEMO_QUESTION_SECONDS` instead of `QUESTION_SECONDS`.
4. WHEN 5 seconds or fewer remain THEN the countdown bar SHALL change to the wrong-answer text colour and pulse by scale only, never by flashing.

### Requirement 6: Corridor visuals

**User Story:** As a student, I want the corridor itself to show how safe I am, so that I read my progress without any separate meter.

#### Acceptance Criteria

1. The system SHALL show the corridor image for the current fear level: level 0 safe, 1 far, 2 mid, and 3 or 4 close.
2. WHEN fear changes THEN the system SHALL crossfade between images over 600 ms if fear fell and 450 ms if it rose, with all four images staying mounted.
3. WHEN fear rises and calm mode is off THEN the system SHALL dip the darkness overlay and shake the stage by 6 px for 180 ms.
4. WHEN fear falls THEN the system SHALL show a faint warm wash for 400 ms.
5. WHILE fear is 1 or higher and calm mode is off THEN the system SHALL flicker the lights at the interval set for that fear level, and SHALL never produce more than 3 flashes in any one second.
6. WHEN the app starts THEN the system SHALL preload all four corridor images.
7. The system SHALL place the question card in the lower third of the stage so it never covers the ghost.

### Requirement 7: Progress and HUD

**User Story:** As a student, I want to see how far through the night I am, so that I know how long I must survive.

#### Acceptance Criteria

1. WHILE a night is in progress THEN the HUD SHALL show the night label, the question count as "answered / total", a dawn bar filled to answered divided by total, the cross indicator and the settings control.
2. The total SHALL include any haunted questions in the night's queue.

### Requirement 8: End states

**User Story:** As a student, I want a clear and memorable ending, so that surviving feels earned and failing makes me want to retry.

#### Acceptance Criteria

1. WHEN a night ends as possessed and calm mode is off THEN the system SHALL scale the close-ghost image from 1 to 1.35 over 400 ms and then cut to a black screen with "It has you.", "Missed questions will return." and a Try again button.
2. WHEN a night ends as possessed and calm mode is on THEN the system SHALL fade to black over 800 ms instead of the lunge, then show the same screen.
3. WHEN a night ends as survived THEN the system SHALL show the dawn gradient over a brightened empty corridor with "Dawn.", "You survived Night I." (or II), the correct count, the number of haunted questions cleared, and buttons for the next step.
4. WHEN the player chooses Try again or Replay THEN the system SHALL restart the same night with the same core questions.
5. The end screen SHALL show the explanation of the final question answered.
6. WHEN the night just survived is Night I THEN the primary button SHALL start Night II, and otherwise SHALL return to the title screen.

### Requirement 9: Haunted revisions

**User Story:** As a student, I want questions I got wrong to come back, so that I actually learn them.

#### Acceptance Criteria

1. WHEN a night ends THEN the system SHALL add the ids missed in that night to `vigil.haunted` and remove any haunted ids answered correctly.
2. WHEN a night starts THEN the system SHALL insert up to 2 haunted ids that are not in that night's core set at random positions, never first.
3. WHEN a haunted question is shown THEN the system SHALL display a HAUNTED tag, a static glitch shadow on the prompt, a one-second glitch on appearance unless calm mode is on, and the line "This one remembers you."
4. IF `vigil.haunted` contains an id that does not exist in the question data THEN the system SHALL ignore and drop it.
5. IF localStorage is unavailable or throws THEN the system SHALL fall back to in-memory storage and SHALL NOT crash.

### Requirement 10: Settings and calm mode

**User Story:** As a player, I want to turn off scares and motion, so that the game is comfortable for me.

#### Acceptance Criteria

1. The system SHALL provide a settings panel with toggles for calm mode, sound and demo mode, and SHALL persist them in localStorage.
2. IF no setting has been saved and the browser reports `prefers-reduced-motion: reduce` THEN the system SHALL start with calm mode on.
3. WHILE calm mode is on THEN the system SHALL disable flicker, shake, the lunge and sound, and SHALL keep the crossfades.
4. WHILE sound is off, which is the default, THEN the system SHALL play no audio, and SHALL only start audio after a user gesture.

### Requirement 11: Accessibility

**User Story:** As a player using a keyboard or assistive technology, I want to play the whole game, so that nothing depends on a mouse or on seeing the art.

#### Acceptance Criteria

1. The system SHALL be playable by keyboard alone: keys 1 to 4 choose options, Enter submits, Escape closes settings, and focus is always visible.
2. WHEN an answer is resolved THEN the system SHALL announce the result and fear level in an `aria-live="polite"` region, for example "Incorrect. Fear level 2 of 4. The ghost is closer."
3. The system SHALL give all text at least 4.5:1 contrast against its background and SHALL never use colour alone to show correct or wrong.
4. The system SHALL make all interactive targets at least 48 px tall.
5. The system SHALL give the active corridor image meaningful alt text from the design system.

### Requirement 12: Content integrity and delivery

**User Story:** As the team, we want the content to be correct and the app to be easy to test, so that judges can use it immediately.

#### Acceptance Criteria

1. WHEN the question data loads THEN the system SHALL validate each question against the schema in `content-rules.md`, skip any invalid question, and log a console warning naming its id.
2. WHEN the agent saves `src/data/questions.json` THEN a hook SHALL run the question validator and report any problem.
3. The system SHALL be a static site on a public URL that needs no login and makes no network requests at runtime except for web fonts.
4. The system SHALL work at 360 px and 1440 px wide, using a centred portrait stage on desktop.
