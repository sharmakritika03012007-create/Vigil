---
inclusion: always
---

# Vigil: tech stack

## Stack
- Vite + React 18 + TypeScript (strict, as scaffolded). Use the latest stable versions.
- State: `useReducer` with one pure reducer in `src/game`. No Redux, Zustand or other state libraries.
- Styling: plain CSS with custom properties (`src/styles/tokens.css`). No Tailwind, no component libraries.
- Animation: CSS transitions and keyframes only. No animation libraries.
- Tests: Vitest for unit tests, fast-check for property-based tests on the game logic.
- Lint: ESLint with the Vite React TypeScript defaults.
- Maths text: plain Unicode (x², √, ×, ÷). No KaTeX or LaTeX.
- Persistence: localStorage only, always wrapped in try/catch with an in-memory fallback.
- Hosting: Vercel static deploy of the main branch. No server, no API routes, no environment variables, no secrets.
- Network: none at runtime except web fonts. Always provide system-font fallbacks.

## Dependencies
Keep them minimal: react, react-dom, vite, typescript, vitest, fast-check, eslint. Ask before adding anything else.

## Commands
`npm run dev`, `npm run build`, `npm run test`, `npm run lint`.
A task is not done until `npm run build` and `npm run test` both pass. Fix type errors properly. Do not use `any` or `@ts-ignore` to get past them.

## Targets
Latest Chrome, Edge, Firefox and Safari, plus mobile Chrome and Safari. Use `100dvh` for full-height layouts. Must work at 360 px wide and on a 1440 px desktop.

## Performance
Corridor images are WebP, about 300 KB or less each, 1200 x 1600. Preload all four on startup so crossfades never stutter.
