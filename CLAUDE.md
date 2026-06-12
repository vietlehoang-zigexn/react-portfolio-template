# React Portfolio — CLAUDE.md

## Project Overview
React portfolio site built with Vite + React 18 + Bootstrap 5. Deployed to GitHub Pages.

## Key Directories
- `src/components/` — React UI components
- `src/hooks/` — custom hooks (e.g. usePortfolioSearch)
- `src/utils/` — pure utility functions (portfolioSearch.js)
- `src/__tests__/` — Vitest test suite
- `public/data/` — JSON data files for portfolio content
- `.github/workflows/` — CI pipelines

## Commands
```bash
npm run dev       # dev server
npm test          # run Vitest test suite
npm run lint      # ESLint
npm run build     # production build
```

## Architecture
- Portfolio search: pure filter in `src/utils/portfolioSearch.js`, debounced in `src/hooks/usePortfolioSearch.js`, rendered by `ArticlePortfolio` component
- Data is loaded from `public/data/sections/portfolio.json`
- Locale strings stored under `item.locales.{title,text,tags}`

## Testing
- Framework: Vitest + @testing-library/react
- Test files: `src/__tests__/`
- Coverage: search filter logic (`filterPortfolioItems`, `stripHtml`)
- **All tests must pass before merging** — enforced by pre-commit hook and CI

## CI / Harness (Level 6)
- `.github/workflows/ci.yml` — runs lint + test on every push/PR
- `.github/workflows/deploy.yml` — deploys to GitHub Pages on push to main
- `.husky/pre-commit` — runs tests locally before each commit

## Rules for Claude
- Do not modify test files unless the user explicitly asks
- Keep `filterPortfolioItems` a pure function with no side effects
- Run `npm test` and confirm green before suggesting any merge
- Never skip pre-commit hooks with `--no-verify` unless explicitly requested
