# Scoundrel

A browser implementation of **Scoundrel**, the solo rogue-like card game by Zach Gage and Kurt Bieg (2011).

Survive a 44-card dungeon: face monsters, equip weapons, drink potions, and clear every card without your health hitting zero.

## Play

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

## Offline PWA

Production builds are a full offline Progressive Web App:

- Service worker precaches JS, CSS, HTML, icons, and self-hosted fonts
- No Google Fonts or other network dependencies at runtime
- SPA navigations fall back to `index.html` while offline
- An “Offline” badge appears when the browser has no network

### Install & verify offline

```bash
npm run build
npm run preview
```

1. Open the preview URL once **online** so the service worker can install and precache assets.
2. In DevTools → Application → Service Workers, confirm the worker is active.
3. Switch to Offline (Network tab → Offline, or turn off Wi‑Fi) and reload — the game should still load and play.
4. Optionally install via the browser “Install app” / Add to Home Screen prompt, then open the installed app with the network off.

## Rules (short)

- Deck: standard 52-card deck minus red face cards and red aces (44 cards).
- Start with 20 health.
- Each room: four face-up cards. Resolve three; the fourth carries over.
- **♠♣ Monsters** deal damage equal to value (J=11 … A=14).
- **♦ Weapons** reduce damage; after a kill, only monsters of value ≤ last kill can be fought with that weapon.
- **♥ Potions** heal (cap 20); only the first potion each room has effect.
- Flee a room to bury it under the dungeon — never two rooms in a row.
- Win by clearing the dungeon. Lose at 0 health.

## Scripts

| Command         | Description                         |
| --------------- | ----------------------------------- |
| `npm run dev`   | Start the Vite dev server           |
| `npm run build` | Typecheck and production build      |
| `npm run lint`  | Run ESLint                          |
| `npm run preview` | Preview the production build (PWA) |
