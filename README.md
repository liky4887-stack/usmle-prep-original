# StepForward (usmle-prep-original)

An original exam-prep web app: quiz generator (tutor/timed), question review with explanations,
self assessments, performance breakdowns, notes and flashcards. Data stays in the browser.

## Content policy
- The question bank (`src/data/bank.json`) is **intentionally empty**.
- Nothing is copied from other products, websites, or books.
- A question may enter the bank only with provenance (author, license) and, unless it is a
  labelled fixture, `reviewed: true` from a qualified medical reviewer. `npm run validate:bank`
  and CI enforce this.
- With an empty bank the app runs on clearly labelled test fixtures (not medical content).

## Develop
```
npm ci
npm run dev
npm test
npm run build
```
