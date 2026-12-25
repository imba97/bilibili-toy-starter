# AGENTS.md — bilibili-toy-starter

> **Repo**: <https://github.com/imba97/bilibili-toy-starter>
> **Note**: This file is informational. The authoritative workflow rules live in the
> `toy` skill (c:\Users\imba97\.agents\skills\toy\SKILL.md). If anything here
> conflicts with the skill, the skill wins.

## Scope

This repo is a **starter** for the Bilibili Toy platform — a Vue 3 SPA built
by Vite and uploaded to `toy create` / `toy update`. It consumes the
[`bilibili-toy`](https://github.com/imba97/bilibili-toy) TypeScript SDK from
npm; the SDK source no longer lives in this repo.

## Hard rules for AI agents

- **Publishing a Toy is a two-stage workflow.** Run `toy create` / `toy update`
  **without** `--yes` first to get a `preview_url`. Do NOT pass `--yes` until
  the human has reviewed the preview and explicitly said "submit".
- **Slug is locked after first publish.** Use `toy update`, never
  delete-and-recreate, to change a slug — that erases the toy's history.
- **Toy pages run under `/toy/<slug>/`.** Keep `base: './'` in
  `vite.config.ts`. Do not switch to absolute `/` paths in built assets, or
  pages will 404.
- **Don't create `toy.yaml`.** Publishing state lives in the official `toy`
  CLI's local history, not in the repo.
- **Run `pnpm check` before committing.** It runs ESLint and vue-tsc.
- **The SDK is consumed from npm, not built locally.** `npm run toy:publish`
  and `npm run toy:update` build the starter with Vite.
  If you need to change SDK behavior, edit the
  [`bilibili-toy`](https://github.com/imba97/bilibili-toy) repo, cut a release,
  then `pnpm update bilibili-toy` here.

## Useful commands

| Command                                   | What it does                                               |
| ----------------------------------------- | ---------------------------------------------------------- |
| `npm run dev`                             | Start the toy dev server on http://localhost:5173          |
| `npm run build`                           | Build the toy into `dist/`                                 |
| `npm run pack:zip`                        | Build toy + zip into a downloadable artifact               |
| `npm run test`                            | Run vitest                                                 |
| `npm run check`                           | Check formatting, lint and Vue types                       |
| `npm run fmt` / `lint` / `staged`         | Apply fixes, run ESLint or check staged files               |
| `npm run typecheck`                       | Run `vue-tsc --noEmit`                                     |
| `npm run hooks:install` / `hooks:status`  | One-shot install + status of git pre-commit hooks          |
| `npm run toy:mylist`                      | List toys for the logged-in account                        |
| `npm run toy:login`                       | `toy login` — bind CLI to a B 站 creator account           |
| `npm run toy:stats`                       | `toy stats` — PV / UV for the current toy                  |
| `npm run toy:history`                     | `toy history` — past publish / update records              |
| `npm run toy:bind` / `toy:unbind`         | `toy video bind` / `unbind` — link/unlink a video to a Toy |
| `npm run toy:publish`                     | `vite build` + `toy create ./dist --json`                  |
| `pnpm toy:update <id>`                    | Build and preview with `toy update <id> ./dist --json`     |
| `pnpm exec esno scripts/publish-toy.ts create` | Build and print the preview URL                    |
| `pnpm exec esno scripts/publish-toy.ts update <id>` | Build and print the update preview URL          |

### Two-stage publish — which entrypoint?

There are **two** publish entrypoints. Pick by intent, not convenience:

- **`npm run toy:publish`** — build with Vite and invoke the Toy CLI.
  Good for scripted / CI flows where the preview URL is captured downstream.
- **`pnpm exec esno scripts/publish-toy.ts create|update`** (also `pnpm toy:update <id>`) — same underlying calls,
  plus parses the JSON response and prints a clear `Preview URL:` banner with
  the next-step hint (re-run with `--yes` after human review). **This is the
  one human authors should use** during interactive publish — the two-stage
  rule from the `toy` skill is easier to follow when the script surfaces
  the preview step explicitly.

Neither wrapper ever passes `--yes`. Submitting for review is always a
human decision echoed back to the CLI manually (see Hard rules above).

## Editing rules

- Edit `src/App.vue` (and `src/pages/` / `src/components/`) to change the toy
  itself.
- ToySDK globals (`ToySDK.*` / `window.toy`) come from the `bilibili-toy`
  package, wired in by `tsconfig.json#compilerOptions.types`
  (`"bilibili-toy/types/toy-sdk.d.ts"`, exposed via
  `package.json#exports["./types/toy-sdk.d.ts"]`). Don't add a `src/types/`
  shim and don't use `/// <reference />`. When B 站 updates the official
  types, edit `bilibili-toy`, cut a release, then `pnpm update bilibili-toy`
  here.
- Edit `src/composables/`, `src/mock/` for app-specific logic and mock hooks.
- Do **not** edit anything under `dist/` — it's a build artifact.
- Use `eslint.config.ts` for formatting and lint rules.
- simple-git-hooks installs the pre-commit hook that runs nano-staged.
- Run standalone TypeScript scripts with `esno`.
