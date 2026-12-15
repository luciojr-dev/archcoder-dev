# archcoder.dev

Free open-source Kanban roadmap to master AI foundations, LLMs, RAG, and Agent Engineering from verified primary sources.

## Stack

- **Framework:** Next.js 15 (App Router, React 19, TypeScript strict)
- **Persistence:** Client-side `localStorage` + versioned `.json` export/import (no database or login required)
- **i18n:** Native typed `PT | EN` dictionaries (`src/i18n/`)
- **Testing:** Vitest + React Testing Library + jsdom

## Scripts

```bash
npm run dev               # Start Next.js dev server
npm run lint              # Run ESLint with --max-warnings=0
npm run typecheck         # Run tsc --noEmit
npm run test              # Run all unit and integration tests
npm run test:unit         # Run unit tests only
npm run test:integration  # Run integration tests only
npm run build             # Production Next.js build
npm run verify            # Run lint, typecheck, test, and build
```

## Module Map (`src/`)

- `src/types/roadmap.ts` — Domain types, 4 stage definitions, type guards, and immutable status helpers.
- `src/data/resources.ts` — Verified 18 curated resources (`4 + 6 + 5 + 3`) and `validateResources()`.
- `src/i18n/` — Typed `PT` and `EN` dictionaries (`pt.ts`, `en.ts`, `types.ts`, `index.ts`).
- `src/lib/storage.ts` — SSR-safe `localStorage` persistence and schema-validated JSON export/import.
- `src/lib/roadmap.ts` — Overall/stage progress calculation, combined filters, and accent-insensitive `Ctrl+K` quick search.
- `src/hooks/useRoadmapStore.ts` — Client hook (`useRoadmapStore`) and shared context (`RoadmapProvider` / `useRoadmap`).
- `src/index.ts` — Public barrel exports for frontend integration.

## Branch & Release Flow

- `main` — Production-ready code (only merged from `release/mvp-v1` at release completion).
- `release/mvp-v1` — Integration branch for MVP v1 waves.
- Feature branches (e.g. `feat/backend-core`) open Pull Requests targeting `release/mvp-v1` and require QA validation before merge.
