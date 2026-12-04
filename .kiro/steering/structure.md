---
inclusion: always
---

# Vigil: project structure

## Layout
```
.kiro/
  steering/            these files
  specs/               feature specs
  hooks/               agent hooks
public/
  images/              corridor-0-safe.webp, corridor-1-far.webp,
                       corridor-2-mid.webp, corridor-3-close.webp
  audio/               own or CC0 audio only
src/
  game/                types.ts, rules.ts, reducer.ts, haunt.ts, *.test.ts
  data/                questions.json
  components/          Corridor, Hud, QuestionCard, FeedbackPanel,
                       EndScreen, NightSelect, SettingsPanel (.tsx)
  styles/              tokens.css, base.css, corridor.css, components.css
  App.tsx, main.tsx
KIRO_NOTES.md          running log of how Kiro was used (feeds the write-up)
CREDITS.md             sources for any audio or font assets
README.md  LICENSE (MIT)
```

## Screen flow
NightSelect (title, Night I, Night II, settings) -> Night (Corridor + Hud + QuestionCard, then FeedbackPanel after each answer) -> EndScreen (survived or possessed).
Both nights are always selectable. There is no locking and no accounts.

## Rules
- `src/game` is pure TypeScript. It never imports React and never touches the DOM.
- Components never decide rules. They read state and dispatch actions.
- All colours come from CSS variables in `tokens.css`. No raw hex values in components or other CSS files.
- Naming: PascalCase components, camelCase functions, kebab-case CSS and image files.
- Tests sit next to the code they test (`reducer.test.ts` beside `reducer.ts`).

## README must contain
How to install, run, test and deploy; the live URL; a pointer to KIRO_NOTES.md; and a disclosure that the corridor art is AI-generated and was created during the submission period.
