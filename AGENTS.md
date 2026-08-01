# Scoundrel

A browser implementation of the solo rogue-like card game **Scoundrel** (see `README.md`).

## Cursor Cloud specific instructions

Single client-side app — a React + TypeScript SPA built with Vite. There is no backend, database, or external service; everything runs in the browser. Dependencies install with `npm install` (Node 22 / npm 10 available on the VM).

Standard commands are documented in `README.md` (`npm run dev`, `npm run build`, `npm run lint`). Non-obvious notes:

- The dev server runs on `http://localhost:5173/`. Vite binds to localhost only; pass `npm run dev -- --host` if you need to reach it from outside the VM.
- Tests: the engine test suite lives at `src/game/engine.test.ts` and is **not** wired into a `package.json` script. Run it directly with `npx tsx src/game/engine.test.ts` (it exits non-zero and throws on failure, prints `All engine tests passed.` on success).
- `npm run build` does a full `tsc -b` typecheck before the Vite build, so it doubles as the typecheck gate.
- The app registers a PWA service worker (`vite-plugin-pwa`). During local dev this is harmless, but a stale service worker can cache old assets — hard-reload / clear the SW if the UI looks out of date after changes.
