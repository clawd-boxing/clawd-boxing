# CLAWD BOXING

A browser-based 3D boxing game starring Clawd. This is the **Phase 1** build: a visual foundation with a working practice ring.

Stack: React 19, Vite, TypeScript, Three.js, React Three Fiber, Drei.

## Run it

You need Node.js 18 or newer.

```bash
npm install
npm run dev        # open http://localhost:5173
```

Other scripts:

```bash
npm run typecheck  # TypeScript check
npm run build      # production build to dist/
npm run preview    # serve the production build
```

To deploy on Vercel, import the repo. The framework preset is **Vite**, the build command is `npm run build` and the output folder is `dist`. The app uses client-side routes (`/lobby`, `/arena`), so add this `vercel.json` if deep links return 404:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

## What works in Phase 1

| Screen | What you can do |
| --- | --- |
| `/` Landing | Hero with a live 3D Clawd shadow-boxing, roadmap, controls |
| `/lobby` | Fighter preview, glove colour picker, guest name, play modes |
| `/arena` | Practice ring: WASD footwork, Shift sprint with stamina, fight camera, HUD, first-time controls tutorial |

The 3D character is built procedurally from separate meshes on a named bone hierarchy (`src/game/character/rig.ts`). Animations drive bones, not meshes. When a rigged GLB exists, give its bones the same names and call `bindGlbSkeleton()`, and the existing animations will drive it.

Animation states so far: idle, fighting stance, walk, run, and a shadow-boxing showcase for menus.

## Not in this build (honest status)

- **Punches, block, dodge, health damage, knockouts.** These are Phase 2. Pressing Q/E/F/Space or clicking in the arena shows a "Phase 2" note. Health bars stay full on purpose.
- **Multiplayer.** This is Phase 3 (Node.js and Colyseus, server-authoritative). The lobby's Quick match and Room buttons are disabled and labelled. Shared message shapes are in `src/shared/protocol.ts`.
- **Progression and leaderboard.** These are Phase 4 and need a backend. Profile stats show "—" and are never calculated in the browser.
- **Wallet and NFT cosmetics.** These are Phase 5. No contracts, chains or transactions are faked.
- **Sound.** Impact sounds arrive with combat in Phase 2.
- **Rapier physics.** This will be added in Phase 2, when collisions between punches and bodies matter. Phase 1 movement uses simple ring bounds and a minimum distance between fighters.

## Testing status

This code was written in an environment that could not install npm packages, so **it has not been run yet**. It was checked as follows:

- Every `.ts`/`.tsx` file parses with TypeScript, with no syntax errors.
- A strict type-check (`strict`, `noUnusedLocals`, `noUnusedParameters`) passes against stand-in type stubs for React, Three.js and R3F.

Expect small fixes on the first `npm run dev`, for example a library version mismatch. Check the browser console and report anything red.

## Project layout

```
src/
  App.tsx                 routes
  styles.css              black/red design tokens and screen styles
  state/profile.ts        guest profile (localStorage)
  shared/protocol.ts      client/server message shapes (Phase 3)
  ui/Logo.tsx             CLAWD BOXING wordmark
  screens/                Landing, Lobby, ArenaScreen (HUD + tutorial)
  game/
    GameScene.tsx         practice ring assembly
    ShowcaseScene.tsx     turntable used on landing + lobby
    arena/                ring, ropes, crowd (instanced), LED screens, lights
    character/            rig, materials, procedural model, animation, Fighter
    player/               keyboard input, movement controller
    camera/FightCamera    third-person camera that frames both fighters
```

## Controls

| Key | Action | Status |
| --- | --- | --- |
| W A S D / arrows | Move | Works |
| Shift | Sprint (uses stamina) | Works |
| Left click | Jab | Phase 2 |
| Right click | Heavy punch | Phase 2 |
| Q | Hook | Phase 2 |
| E | Uppercut | Phase 2 |
| F | Block | Phase 2 |
| Space | Dodge | Phase 2 |

The arena stops Space from scrolling, the right-click menu from opening, and F from starting quick-find. Keys typed into input fields are ignored.
