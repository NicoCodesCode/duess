# Contributing to Duess

Thanks for your interest! Duess is a small local-first PWA for tracking homework, projects and exams, and contributions of any size are welcome.

## Getting started

Requirements: Node.js `^22.18.0 || >=24.12.0` and [pnpm](https://pnpm.io/).

```sh
git clone https://github.com/NicoCodesCode/duess.git
cd duess
pnpm install
pnpm dev
```

- Run the tests with `pnpm test:unit`. Date logic is timezone-sensitive, so also run `TZ=Asia/Tokyo pnpm test:unit` when you touch it.
- Service workers only run in production builds. To test offline mode, use `pnpm build && pnpm preview`.
- See `package.json` for the lint and format scripts, and run them before opening a PR.

## Project structure

- `src/types/`: the `Task` type and allowed task types
- `src/logic/`: pure functions (validation, sorting, grouping, parsing)
- `src/db/`: Dexie database and storage functions
- `src/components/`: Vue components

## Ground rules

- **Pure logic goes in `src/logic/` and gets tests.** Keep components thin.
- **"Today" means the user's local day, never the UTC day.** Use the local date getters.
- **Never hard-delete tasks.** Deleting sets `tombstone`, and every write bumps `lastUpdated`. This keeps the data sync-ready.
- **Don't change the stored shape of a `Task` casually.** It is synced data, so changes need a Dexie migration. Open an issue first.

## Workflow

1. Pick an issue (look for `good first issue`) and comment so nobody duplicates work. For larger changes, open an issue first.
2. Fork the repo and create a branch.
3. Make small, focused commits using [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`).
4. Make sure the tests, lint and build pass. A CI check runs the same steps on every pull request (lint, tests, including a run in the `Asia/Tokyo` timezone, and the build), and it needs to be green before your PR is merged.
5. Open a pull request that says what changed and links the issue (`Closes #12`).

## AI-assisted contributions

Using AI tools is fine, but you're responsible for the result. Read and understand the code you submit, test it yourself, and mention in the PR description that a tool helped.

## Reporting bugs

Open an issue with what you did, what you expected, what happened, and your device and browser.
