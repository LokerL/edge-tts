# Repository Guidelines

## Project Structure & Module Organization

Source lives in `src/`, split into `main` (Nest-powered Electron process), `preload` (context bridge helpers and channel typings), and `render` (Vue 3 UI). Keep providers and IPC handlers under `src/main`, ship renderer modules in `src/render/components`, and drop static assets into `src/render/assets` or `src/render/public`. Build artifacts land in `dist/`, while repo-level tooling (.config files, tsconfig, vite config) stays at the root for shared access.

## Build, Test, and Development Commands

- `pnpm install --frozen-lockfile` keeps the workspace aligned with `pnpm-lock.yaml` and runs the postinstall hook (simple-git-hooks + electron deps).
- `pnpm dev` wipes `dist/` and launches Vite with Doubleshot so the main Nest app and renderer hot-reload together.
- `pnpm debug` mirrors `dev` but adds `--dsb-debug` so you can attach Electron DevTools early.
- `pnpm build` performs a clean production bundle for both processes and feeds it to `electron-builder`.
- `pnpm lint` / `pnpm lint:fix` enforce the shared ESLint preset, while `pnpm format-check` / `pnpm format` run Prettier verification and writes.

## Coding Style & Naming Conventions

The repo targets modern TypeScript and Vue SFCs with two-space indentation, Prettier `semi: false`, `singleQuote: true`, and `trailingComma: 'es5'`. Follow the Nest pattern: `PascalCase` modules/services (e.g., `AppModule`), `camelCase` methods, and `kebab-case` filenames for renderer components (`EdgeList.vue` sits under `components/edge-list/`). Shared imports should prefer the configured aliases (`@main/*`, `@render/*`) instead of relative paths. Run `pnpm lint` before pushing so ESLint and the Lightwing config can catch cross-process issues early.

## Testing Guidelines

Automated tests are not scaffolded yet, but new features should add coverage using Nest's `@nestjs/testing` utilities for `src/main` providers and `@vue/test-utils` + Vitest for renderer units. Place specs beside the file or under `src/**/__tests__` with a `.spec.ts` suffix, and target ≥80% coverage using `vitest run --coverage` (add a `test` script before opening a PR). Until suites exist, document manual smoke tests: run `pnpm dev`, exercise critical IPC calls via the renderer, and finish with `pnpm build` to ensure packaging still succeeds.

## Commit & Pull Request Guidelines

Recent history (`git log --oneline`) shows concise, present-tense summaries (e.g., `code format`), so keep messages short, imperative, and scoped ("fix preload IPC logging"). Reference issue IDs in the subject or body. Each PR should describe the motivation, list the commands you ran, and attach screenshots or screen recordings for renderer changes. Ensure CI-ready steps (`pnpm lint`, manual dev/build run) are done before requesting review, and avoid mixing unrelated refactors with feature commits.

## Environment & Tooling Notes

Use `pnpm` only—the `.npmrc` options are required for Electron-native modules to install cleanly. The `postinstall` script configures `simple-git-hooks` so staged files automatically pass lint-staged; do not bypass it unless the hook blocks urgent hotfixes. When editing Electron builder config or Vite settings, note that preload types are exposed via `src/preload/index.d.ts`, so keep that contract up to date for renderer authors.
