---
inclusion: always
---

# Vigil: design system

## Identity
A faded Victorian hotel corridor at night. Warm lamplight against cold teal. Dread comes from restraint: darkness, implication and one figure at a distance. No gore, no blood splatter, no cheap horror clichés.

## Colour tokens (define once in `src/styles/tokens.css`)
Values are approximate. Sample the final art with an eyedropper and update `tokens.css` only.

| Token | Value | Use |
|---|---|---|
| `--void` | #050806 | page background, text on lamp buttons |
| `--teal-900` | #0b1f1d | cards, panels |
| `--teal-700` | #163632 | borders on panels, hover surfaces |
| `--lamp` | #f2c97d | accent, focus rings, progress, primary buttons |
| `--lamp-core` | #fff1d0 | glow highlights |
| `--carpet` | #6b4a32 | decorative warm tone |
| `--bone` | #e9e3d2 | primary text |
| `--bone-dim` | #a9a595 | secondary text |
| `--blood` | #8c1d1d | decoration only, never for text |
| `--blood-text` | #e07a6e | wrong-answer text and icons |
| `--dawn-1` / `--dawn-2` | #f6b26b / #fbe3b5 | dawn gradient |

All text must meet 4.5:1 contrast against its background. Never use colour alone to show correct or wrong: always pair it with an icon and a word.

## Typography
- Display: Cormorant Garamond 600/700 (titles, ghost lines, end screens). Fallback Georgia, serif.
- UI and questions: Inter 400/500/600. Fallback system-ui, sans-serif.
- Sizes: question 20px (22px on desktop), options 18px, HUD 13px uppercase with 0.12em tracking, title `clamp(40px, 8vw, 56px)`.

## Stage layout
- The art is portrait (3:4). Desktop: a centred stage, full height (`100dvh`), width from the aspect ratio, with `--void` on both sides. Mobile: the stage fills the screen, `object-fit: cover`, `object-position: center 40%`.
- Layers, bottom to top: corridor images (four stacked `<img>` elements), darkness overlay, vignette, dawn glow, HUD, question card or screens, lunge layer.
- The question card sits on the lower third (the empty carpet). It must never cover the ghost.

## Fear level to visuals (the core rule)
| Fear | Image | Darkness overlay | Vignette | Flicker |
|---|---|---|---|---|
| 0 | `corridor-0-safe` | 0 | 0.15 | none; lamp "breathes" (opacity ±3% over 6s) |
| 1 | `corridor-1-far` | 0.05 | 0.30 | one soft dip every 8 to 12 s |
| 2 | `corridor-2-mid` | 0.12 | 0.45 | one dip every 4 to 6 s |
| 3 | `corridor-3-close` | 0.20 | 0.60 | one dip every 1.5 to 3 s |
| 4 | `corridor-3-close` | lunge, then black | n/a | n/a |

Alt text: "An empty, lit corridor", "A hooded figure far down the dim corridor", "The hooded figure halfway down the corridor", "The hooded figure right beside you".

## Motion
- Crossfade between images: 600 ms ease-in-out when fear drops, 450 ms when it rises. All four images stay mounted; only opacity changes.
- Wrong answer: the darkness overlay jumps +0.35 over 120 ms then settles over 400 ms; the stage shakes 6 px horizontally for 180 ms.
- Right answer: a faint `--lamp` wash at 0.12 opacity fades in and out over 400 ms.
- Flicker dip: opacity to 0.78 for 90 ms, back over 160 ms. Never more than 3 flashes in any one second (WCAG 2.3.1).
- Cross: dim until earned; glows `--lamp` while held; on use it scales to 1.4 and fades over 400 ms.
- Possessed: the close image scales from 1 to 1.35 over 400 ms, then cuts to black. This is the only jumpscare.
- Survived: a warm `--dawn` gradient grows from the top right over 1.2 s, the stage brightens to 1.1, the ghost is gone.

## Calm mode
On by default when `prefers-reduced-motion` is set; otherwise a toggle in settings, persisted. Calm mode removes flicker, shake and the lunge (possessed becomes an 800 ms fade to black) and keeps sound off. Crossfades stay.

## Components
- **HUD (top):** a 4 px dawn bar (track `bone` at 15%, fill `dawn-1` to `dawn-2`, width = answered / total), label "NIGHT I · 3 / 6", cross indicator, settings gear.
- **Question card:** `teal-900` at 85% opacity, 1px `lamp` border at 25%, radius 12px. A 25 s countdown bar sits on top; in the last 5 s it turns `blood-text` and pulses by scale only (1.00 to 1.03).
- **Options:** full-width buttons, at least 48 px tall. Hover and focus-visible: `lamp` border and a 2 px `lamp` outline with 2 px offset. After answering: correct shows a check, the word "Correct" and a `lamp` border; wrong shows a cross, "Incorrect" and `blood-text`, plus the right answer.
- **Numeric input:** large, auto-focused, Enter submits.
- **Feedback panel:** a Display-font result line, one ghost line, the explanation, and a Continue button (auto-focused).
- **Haunted question:** a small "HAUNTED" tag and a static 2 px teal and blood text-shadow on the prompt. In normal mode, one 1 s glitch on appearance. None in calm mode.
- **Buttons:** primary is `lamp` background with `void` text; secondary is outlined `bone`.
- **End screens:** Survived: "Dawn." plus "You survived Night I.", correct count, haunted questions cleared, buttons "Next night" and "Replay". Possessed: black, "It has you.", "Missed questions will return.", button "Try again".

## Ghost voice (use these, do not invent others)
- Correct: "The light steadies." / "It hesitates." / "Keep going."
- Wrong: "It moves closer." / "The lights shudder." / "Do not look away."
- Cross used: "The cross shatters. It was enough. This time."
- Timeout: "You hesitated. It didn't."
- Haunted question: "This one remembers you."

## Accessibility
- Keyboard: 1 to 4 choose an option, Enter submits, Escape closes settings. Visible focus everywhere.
- An `aria-live="polite"` region announces results and fear changes, for example "Incorrect. Fear level 2 of 4. The ghost is closer."
- Touch targets are at least 48 px. Respect `prefers-reduced-motion`.

## Audio
Off by default and only started after a user gesture. Optional low ambient hum and a heartbeat that speeds up with fear. Use only audio we made or CC0 audio, credited in CREDITS.md. No copyrighted music.
