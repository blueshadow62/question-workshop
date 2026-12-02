# app/

Question Workshop (질문 공방): a Google Apps Script web app bound to a Google Sheet. It runs the Question Formulation Technique (QFT) of the Right Question Institute as a group game. This file is for people who open the code. It is not uploaded to Google.

## Three layers

| Layer | Files | What it does |
|---|---|---|
| Pure logic | `Logic.gs`, `Api.gs`, `MemStore.gs`, `Seed.gs`, `Tests.gs` | No Google services. `Logic.gs` has the rules (join codes, input checks, stamps, scoring). `Api.gs` has the server behavior over a `store` object. `MemStore.gs` is an in-memory store for tests and the preview. `Seed.gs` has the practice items (50 per language). `Tests.gs` has `runTests_()`. |
| Google | `Code.gs`, `Store.gs`, `appsscript.json` | `Code.gs` has the entry points: `doGet`, the sheet menu, Setup and the public server functions (lock and error guard around `Api.gs`). `addQuestion` does not take the lock: it adds one row at the end, and question numbers are given when the rows are read (`questionNos_` in `Logic.gs`). It takes the lock only when the `Questions` header has a missing column. `Store.gs` is the `store` over this spreadsheet (5-second cache). `appsscript.json` is the manifest (two OAuth scopes, web app runs as the deployer). |
| Screens | `index.html`, `style.css.html`, `i18n.js.html`, `app.js.html`, `stages.js.html`, `teacher.js.html`, `practice.js.html` | `index.html` is the page frame. `style.css.html` is the style. `i18n.js.html` holds every screen text in Korean and English. `app.js.html` has the shared helpers, home, join and the group frame. `stages.js.html` has the group screens of stages 0-7. `teacher.js.html` has the teacher view. `practice.js.html` has practice mode. |

In the Apps Script editor, an HTML file has no final `.html` in its name: `style.css.html` is the HTML file `style.css`.

## Commands (from the repository root)

- `node tools/test.js`: runs the pure layer and `runTests_()`, then `tools/check-public.js` and `tools/test-google.js` (the Google layer over fake services).
- `node tools/build.js`: builds `preview/index.html` with a mock server.
- `node tools/smoke.js` (add `--shot` for pictures): opens the preview in headless Edge and checks each screen.

## Public names

Any top-level server function whose name does not end with `_` can be called by anyone through `google.script.run`. There are exactly 13 public functions: `doGet`, `onOpen`, `menuSetup`, `menuOpenTeacher`, `menuShowGuide`, `createSession`, `setStage`, `joinGroup`, `getState`, `addQuestion`, `saveGroupWork`, `getPracticeSet`, `savePracticeResult`. Every other top-level function ends with `_`. `tools/check-public.js` checks this.

## Guides

- Teachers: `docs/설치_안내_ko.md`, `docs/install_guide_en.md`
- Uploading the code and the deployment checklist: `docs/올리기_안내.md`
- Design: `docs/설계_2026-11-30.html`
- License: `LICENSE.md`
