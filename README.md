# Duess

A small, mobile-first app that helps students keep track of what's due: homework, projects, exams, and more.

**[Live demo](https://nicocodescode.github.io/duess/)**: open it on your phone and use your browser's "Install app" option.

<p align="center">
  <img src="docs/screenshot.png" alt="Duess screenshot" width="300" />
</p>

## Features

Each task has a subject, a title (e.g. "Chemistry homework"), a due date, a type, and a completion status.

- [x] Add, edit, delete, and complete tasks
- [x] Sort by due date, group by subject, hide completed
- [x] Overdue highlighting
- [x] Installable PWA that works offline
- [x] Light and dark mode
- [ ] Smart quick entry (type a short phrase, get a structured task)
- [ ] JSON export/import
- [ ] Optional sync across devices (FastAPI backend)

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
- `src/logic/`: pure functions (validation, sorting, grouping, overdue detection)
- `src/db/`: Dexie database and storage functions
- `src/components/`: Vue components

## Roadmap

1. ~~Data model, validation, storage, core logic~~
2. ~~Mobile UI, PWA layer, deployment~~
3. Smart quick-entry parser
4. JSON export/import
5. Sync backend

## Contributing

Contributions and ideas are welcome. Please open an issue first for larger changes. Commits follow [Conventional Commits](https://www.conventionalcommits.org/).

## License

[MIT](LICENSE)
