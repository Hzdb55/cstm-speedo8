# AGENTS.md

Static HTML/CSS/JavaScript CEF speedometer template for **JGV:RP (`rage-jgvrp`)**. Players fork this repository to design custom in-game vehicle speedometers, host the static files over HTTPS, and attach the URL to a vehicle in-game.

This file is self-contained so agents can safely modify or customize this project even when `rage-jgvrp` is not open in the workspace.

## Architecture & Files

No build step, no bundler, and no external runtime dependencies by default.

| File | Role |
|---|---|
| `index.html` | Minimal semantic markup for all dashboard metrics; loads `styles.css` and `script.js` via relative paths. |
| `script.js` | Global `window` callbacks invoked by the JGV:RP client to update the DOM. |
| `styles.css` | Transparent viewport background, non-selectable text, and fixed overlay positioning. |
| `_headers` | Cloudflare Pages HTTP headers configured for iframe embedding and `eval()` execution. |
| `README.md` | Player- and developer-facing setup, API reference, local testing, and hosting guide. |

## Game Client Contract (`rage-jgvrp`)

In `rage-jgvrp`, `App/Client/Module/Vehicle/VehicleDashboard.js` embeds the custom speedometer URL inside a sandboxed NUI `<iframe>` (`App/Bridge/cef/host.js`), polls vehicle telemetry every **100 ms**, and calls global functions on the iframe via `eval()` whenever a field changes. Whenever `engine` changes, the client clears its change cache and re-sends every metric.

### Global Callback Functions

Every function below is invoked on the page's global `window` object:

| Function | Signature | Values / Units | Notes |
|---|---|---|---|
| `setEngine` | `(state: boolean)` | `true` = running, `false` = off | Engine toggle triggers a full re-sync of all fields. |
| `setLocked` | `(state: boolean)` | `true` = locked, `false` = unlocked | Guarded by `typeof setLocked === 'function'` on the client for backwards compatibility. |
| `setSpeedMode` | `(mode: number)` | `0` = KM/H, `1` = MPH, `2` = Knots | Sent before `setSpeed`. Boats (class `14`) default to `2`; land vehicles default to `1`. |
| `setSpeed` | `(speed: number)` | Meters per second (`m/s`), `>= 0` | Multiply by `3.6` (KM/H), `2.236936` (MPH), or `1.943844` (Knots). |
| `setRPM` | `(rpm: number)` | Normalized `0` to `1` | Always `0` when engine is off. Scale manually (e.g. `rpm * 8000`) for tachometer labels. |
| `setGear` | `(gear: number)` | Integer `0..N` | `0` = reverse/neutral while engine is on; `1..N` = forward gears; `1` when engine is off. |
| `setFuel` | `(fuel: number)` | Normalized `0` to `1` | Multiply by `100` for `%`. Defaults to `1` if vehicle has no fuel capacity. |
| `setHealth` | `(health: number)` | `engineHealth / 1000` (normally `0` to `1`) | Can briefly dip below `0` on burning/destroyed vehicles — clamp `[0, 1]` before rendering bars. `< 0.2` = totalled. |
| `setHeadlights` | `(state: number)` | `0` = Off, `1` = Low Beam, `2` = High Beam | Integer enum. |
| `setLeftIndicator` | `(state: boolean)` | `true` = on, `false` = off | Independent of right indicator. |
| `setRightIndicator` | `(state: boolean)` | `true` = on, `false` = off | Both left and right `true` = hazards. |
| `setSeatbelts` | `(state: boolean)` | `true` = fastened, `false` = unfastened | Boolean. |
| `setOdometer` | `(distance: number)` | Total distance in **miles** | Sent rounded to 1 decimal place (e.g. `123.4`). |

### Runtime Environment Constraints

- **Global scope is mandatory**: The game client executes expressions like `setSpeed(24.5)` and `setLeftIndicator(true)` directly via `eval()`. Keep all 13 `set*` functions on `window`. If you introduce `<script type="module">`, TypeScript, or a bundler (Vite/React/Vue), you **must** assign every callback explicitly to `window` (e.g., `window.setSpeed = setSpeed;`).
- **Display-only sandbox**: The client calls `browser.setAllowedEvents(['none'])`. Do **not** rely on `mp.trigger`, `mp.events.call`, or `mp.events.callProc` — they are blocked for custom speedometers.
- **User preferences**: Players toggle mouse cursor focus on the custom speedometer with **`F5`**. Persist custom UI settings (dragged position, scale, colors, unit override) with `localStorage`.
- **Transparent background**: Keep `body { background-color: transparent !important; }` (and avoid opaque full-screen wrappers) so the game renders behind the overlay.
- **Viewport & interaction hygiene**: Keep `user-select: none` and avoid trapping pointer events outside the speedometer container.
- **Excluded vehicle classes**: Helicopters (`15`) and planes (`16`) do not show the speedometer; turn indicators are disabled in-game on cycles (`13`), boats (`14`), aircraft (`15`/`16`), and trains (`21`).
- **HTTP headers (`_headers`)**: Never add `X-Frame-Options: DENY` or `SAMEORIGIN`, and never remove `'unsafe-eval'` from `Content-Security-Policy` `script-src` — either breaks the JGV:RP iframe bridge.
- **Relative asset paths**: Use relative paths (`styles.css`, `script.js`, `./assets/...`) instead of leading-slash root paths so the speedometer works on Cloudflare Pages, GitHub Pages subpaths, and local previews.

## Conventions

- Keep the reference template (`index.html`, `script.js`, `styles.css`) minimal, readable, and dependency-free unless the user explicitly asks to introduce a framework or design overhaul.
- Guard DOM updates against missing elements (`if (!elements.x) return;`) so early calls before `DOMContentLoaded` or user-customized markup omitting optional fields never throw.
- Store `lastSpeed` (or full state) so calling `setSpeedMode(mode)` updates the displayed speed unit immediately without waiting for the next `setSpeed` call.
- Match existing formatting: 4-space indentation, semicolons, JSDoc comments on public `set*` callbacks.

## Verification

1. **Syntax check**: Run `node --check script.js` after editing JavaScript.
2. **Browser preview**: Open `index.html` in a browser, open DevTools Console, and exercise all 13 callbacks (including `setLeftIndicator` / `setRightIndicator` combinations `Off/Off`, `On/Off`, `Off/On`, `On/On`, `setLocked(true)` / `setLocked(false)`, `setSpeedMode(0|1|2)` with `setSpeed`, and `setRPM(0)`..`setRPM(1)`).
3. **If also modifying `rage-jgvrp`**: Rebuild the client bundle in `rage-jgvrp` with `npm run build:fast` (see `rage-jgvrp/AGENTS.md`) and test in-game with both the default HUD and a custom speedometer URL.

## Common Pitfalls

- **Hiding callbacks in module/IIFE scope**: Switching to `<script type="module">` without `window.setX = setX` silently breaks all live telemetry updates.
- **Wrong RPM scale**: `setRPM` receives `0–1`, not `0–8000`.
- **Wrong speed unit**: `setSpeed` always receives `m/s`, not MPH or KM/H.
- **Unclamped health/fuel**: `setHealth` can momentarily go negative on burning engines; clamp before setting CSS widths or SVG stroke offsets.
- **CSP / framing breakage**: Tightening `_headers` to drop `'unsafe-eval'` or deny framing prevents the game client from loading or updating the speedometer.
