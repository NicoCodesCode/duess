# Duess

A small, mobile-first app that helps students keep track of what's due: homework, projects, exams, and more.

**[Live demo](https://nicocodescode.github.io/duess/)**: open it on your phone and use your browser's "Install app" option.

<p align="center">
  <img src="docs/screenshot.png" alt="Duess screenshot" width="450" style="border-radius: 16px;" />
</p>

## Features

Each task has a subject, a title (e.g. "Chemistry homework"), a due date, a type, and a completion status.

- [x] Add, edit, delete, and complete tasks
- [x] Sort by due date, group by subject, hide completed
- [x] Overdue highlighting
- [x] Installable PWA that works offline
- [x] Light and dark mode
- [x] Smart quick entry (type "chem hw fri" and review the prefilled form)
- [ ] Optional sync across devices (FastAPI backend)

## Quick entry

Type a short phrase in the box at the top and press Enter. Duess works out the subject, type, due date and title, then opens the form prefilled so you can review it before saving. Nothing is saved until you confirm.

| You type                              | You get                                                   |
| ------------------------------------- | --------------------------------------------------------- |
| `chem hw fri`                         | Chem, homework, next Friday, "Chem homework"              |
| `math exam dec 5`                     | Math, exam, December 5, "Math exam"                       |
| `bio project in 2 weeks`              | Bio, project, 14 days from today, "Bio project"           |
| `chemistry hw next fri atomic models` | Chemistry, homework, Friday of next week, "Atomic models" |

**How it reads your phrase**

- **Type:** `hw`, `homework`, `assignment`, `exam`, `test`, `quiz`, `project`, `proj`
- **Date:** `today`, `tomorrow`, `tmr`, a weekday (`fri`, `friday`), `next fri`, `in 3 days`, `in 2 weeks`, `dec 5`, `5 dec`, `12/5` (month/day), or `2026-12-05`
- **Subject:** if a word matches a subject you've already used (or is a unique prefix of one, like `che` for `Chemistry`), that's the subject. Otherwise it's the first word that isn't a type or a date.
- **Title:** whatever words are left over. If there are none, it joins the subject and the type like "Chem homework".

A weekday always means its next occurrence, so type `today` if you mean today. Multi-word subjects like "computer science" aren't recognized yet.

Spanish and English keywords can be mixed. Try `calculus tarea lunes`, `biología exam mañana` or `art proyecto 5 de diciembre`. Accents are optional for keywords, but subjects and titles keep their accents.

- **Type:** `tarea` (homework), `examen`, `prueba`, `quiz` (exam), `proyecto` (project)
- **Date:** `hoy`, `mañana`, weekdays (`lunes`, `mié`, `vie`), `próximo lunes`, `en 3 días`, `en 2 semanas`, `5 dic`, `5 de diciembre` or `diciembre 5`. By itself `mar` means Tuesday; `mar 5` and `5 mar` mean March 5.

## Design: local-first, sync later

Your data lives on your device, in the browser's IndexedDB. There are no accounts, no server, and no cost, and the app works without a connection. Optional multi-device sync is planned as a later phase, and the data model is already sync-ready: UUID identity, a UTC `lastUpdated` timestamp, and soft deletes (tombstones), so deletions can propagate between devices.

## Tech stack

- [Vue 3](https://vuejs.org/) + TypeScript + [Vite](https://vite.dev/)
- [Dexie](https://dexie.org/) for IndexedDB storage
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) for the manifest and service worker
- [Vitest](https://vitest.dev/) with fake-indexeddb for tests; ESLint and Prettier for code quality
- GitHub Actions deploying to GitHub Pages (tests gate every deploy)
- FastAPI + SQL for the sync backend (planned)

## Getting started

Requirements: Node.js `^22.18.0 || >=24.12.0` and [pnpm](https://pnpm.io/).

```sh
git clone https://github.com/NicoCodesCode/duess.git
cd duess
pnpm install
pnpm dev
```

Run the tests with `pnpm test:unit`. Service workers only run in production builds, so to try offline mode use `pnpm build && pnpm preview`.

## Project structure

- `src/types/`: the `Task` type and allowed task types
- `src/logic/`: pure functions (validation, sorting, grouping, overdue detection, quick-entry parser)
- `src/db/`: Dexie database and storage functions
- `src/components/`: Vue components

## Roadmap

1. ~~Data model, validation, storage, core logic~~
2. ~~Mobile UI, PWA layer, deployment~~
3. ~~Smart quick-entry parser~~
4. Sync backend

## Contributing

Contributions and ideas are welcome. Please open an issue first for larger changes. Commits follow [Conventional Commits](https://www.conventionalcommits.org/).

## License

[MIT](LICENSE)
