# Vigil

A browser maths-practice game built for Kiroween 2026 (category: Costume Contest). The player stands in a first-person haunted corridor while the Examiner, a ghost, quizzes them. Wrong answers darken the corridor and bring the ghost closer; right answers bring the light back.

## Install

Requires Node 20+. Clone the repo, then:

```sh
npm install
```

## Run (development)

```sh
npm run dev
```

## Test

```sh
npm run test
```

Also available:

```sh
npm run lint
npm run validate:questions   # structure check on src/data/questions.json
npm run check:tokens         # no raw hex colours outside src/styles/tokens.css
```

## Deploy

Vercel static deploy of the `main` branch. No server, no API routes, no environment variables.

1. Push `main` to the remote.
2. In Vercel, import the repo with the Vite preset (build `npm run build`, output `dist`).

Live URL: **LIVE_URL_PLACEHOLDER** (fill in after the first deploy).

## Notes

- How Kiro was used during the build is logged in [KIRO_NOTES.md](KIRO_NOTES.md).
- The corridor art in `public/images/` is AI-generated and was created during the submission period.
- Questions are adapted from past JEE Main papers.
- Licence: MIT — see [LICENSE](LICENSE).
