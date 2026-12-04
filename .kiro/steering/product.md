---
inclusion: always
---

# Vigil: product context

## What it is
Vigil is a browser maths-practice game built for Kiroween 2026 (category: Costume Contest). The player stands in a first-person haunted corridor at night while a ghost, the Examiner, quizzes them. Wrong answers darken the corridor and bring the ghost closer. Right answers bring the light back and push the ghost away. A night is survived by answering every question without the ghost reaching you.

## Problem and audience
- Problem: students know what to practise but put off starting, and ordinary quiz apps give no emotional feedback, so they are easy to ignore.
- Audience: school students (roughly class 8 to 10 maths) and anyone rebuilding the basics.
- The spooky design is the feedback system. Do not add decoration that does not communicate game state.

## Core loop
Question -> answer -> corridor reacts -> next question -> dawn (survived) or possessed (failed).
Learning hook: questions answered wrong come back ("haunt") in later nights until they are answered correctly.

## Scope (hard limits, the deadline is fixed)
- In: maths only; two nights of 6 questions each; haunted revisions; calm mode; settings (calm mode, sound, demo mode).
- Out: accounts, backend, database, multiplayer, leaderboards, runtime AI-generated questions, other subjects, native apps.
- Never add a feature that is not in the active spec. If something seems missing, say so instead of building it.

## Tone
Second person, short, restrained. Ominous but never mocking: a wrong answer is tension, not punishment. Dread comes from implication, not gore.

## Working rules for the agent
- Every teammate must be able to read and modify every file. Use small functions, plain names, and a short comment on any non-obvious logic.
- After each task, summarise what changed in 2 to 3 plain sentences.
- Never edit, move or delete anything inside .kiro/ unless asked. Never add .kiro to .gitignore.
- After finishing each spec task, append one line to KIRO_NOTES.md: date, Kiro feature used, what it did.
- The corridor art in public/images is AI-generated and disclosed in the README. Do not regenerate or replace it.
