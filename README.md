# JGV:RP Custom Speedometer Template

A lightweight, dependency-free HTML/CSS/JavaScript starter template for building custom CEF vehicle speedometers for **JGV:RP (`rage-jgvrp`)**.

Fork or clone this repository, customize the UI however you like, host it on a static HTTPS host (such as Cloudflare Pages or GitHub Pages), and attach your URL to a vehicle in-game.

---

## How It Works In-Game

1. **Attach to a vehicle**: Take your vehicle to the **Mod Shop**, open **Custom Speedometer**, and enter the `https://` URL where your speedometer is hosted. Leave the field empty to revert to the default HUD speedometer.
2. **Client toggle**: Players can enable or disable custom speedometers in **Game Settings → Custom Speedometer** (enabled by default).
3. **Interactive cursor (`F5`)**: While inside a vehicle with a custom speedometer, press **`F5`** to toggle mouse cursor focus if your speedometer has interactive controls (such as a settings menu or drag-to-move layout).
4. **Live updates**: When you enter a supported vehicle, the game client loads your URL in an embedded browser overlay and polls vehicle state every **100 ms**, invoking global JavaScript functions on your page whenever a value changes.
   - Aircraft (helicopters and planes, GTA classes `15` and `16`) do not load the speedometer.
   - Boats (class `14`) automatically set `speedMode` to `2` (Knots); land vehicles use `1` (MPH).
   - Whenever the engine turns on or off, the client re-sends all metrics so your dashboard stays in sync.

---

## Project Files

| File | Purpose |
|---|---|
| `index.html` | Minimal dashboard markup displaying all vehicle metrics. |
| `script.js` | Global callback functions invoked by the JGV:RP client. |
| `styles.css` | Transparent-background styling and fixed bottom-right layout. |
| `_headers` | Cloudflare Pages HTTP headers allowing iframe embedding and `eval()` calls. |
| `AGENTS.md` | Self-contained specification and guardrails for AI coding assistants. |

---

## Callback API Reference

The JGV:RP client invokes these **global** (`window.*`) functions directly on your page. Any callback you don't need can be omitted or left as a no-op, though implementing all 13 ensures full telemetry support.

### Quick Summary

| Function | Parameter | Type | Range / Values |
|---|---|---|---|
| `setEngine(state)` | `state` | `boolean` | `true` = On, `false` = Off |
| `setLocked(state)` | `state` | `boolean` | `true` = Locked, `false` = Unlocked |
| `setSpeedMode(mode)` | `mode` | `number` | `0` = KM/H, `1` = MPH, `2` = Knots |
| `setSpeed(speed)` | `speed` | `number` | Speed in **m/s** (`>= 0`) |
| `setRPM(rpm)` | `rpm` | `number` | Normalized `0` to `1` (`0` when engine is off) |
| `setGear(gear)` | `gear` | `number` | `0` = Reverse/Neutral, `1..N` = Forward gears |
| `setFuel(fuel)` | `fuel` | `number` | Normalized `0` to `1` (`0%` to `100%`) |
| `setHealth(health)` | `health` | `number` | Normalized engine health (`0` to `1`; `< 0.2` = totalled) |
| `setHeadlights(state)` | `state` | `number` | `0` = Off, `1` = Low Beam, `2` = High Beam |
| `setLeftIndicator(state)` | `state` | `boolean` | `true` = Left signal on, `false` = Off |
| `setRightIndicator(state)` | `state` | `boolean` | `true` = Right signal on, `false` = Off |
| `setSeatbelts(state)` | `state` | `boolean` | `true` = Fastened, `false` = Unfastened |
| `setOdometer(distance)` | `distance` | `number` | Total mileage in **miles** (1 decimal place) |

### Detailed Callbacks

#### `setEngine(state)`
Updates the engine state display.
- `state` (`boolean`): `true` when the engine is running, `false` when off.

#### `setLocked(state)`
Updates the vehicle door lock status display.
- `state` (`boolean`): `true` when doors are locked, `false` when unlocked.
- *Note*: The game client checks `typeof setLocked === 'function'` before calling this, so older speedometers without `setLocked` remain compatible.

#### `setSpeedMode(mode)`
Sets the unit used to format speed values.
- `mode` (`number`):
  - `0` — Kilometers per hour (`speed * 3.6`)
  - `1` — Miles per hour (`speed * 2.236936`)
  - `2` — Knots (`speed * 1.943844`)

#### `setSpeed(speed)`
Updates the speed display.
- `speed` (`number`): Vehicle speed in **meters per second (m/s)**. Convert using `speedMode` (see `setSpeedMode`).

#### `setRPM(rpm)`
Updates the RPM display.
- `rpm` (`number`): Normalized RPM from `0` to `1` (not raw RPM like `0–8000`). Always `0` when the engine is off. Multiply by your desired max RPM (e.g., `rpm * 8000`) if building an analog tachometer.

#### `setGear(gear)`
Updates the current gear display.
- `gear` (`number`): `0` represents reverse/neutral while the engine is running; `1` and above are forward gears. Defaults to `1` when the engine is off.

#### `setFuel(fuel)`
Updates the fuel level display.
- `fuel` (`number`): Normalized ratio from `0` to `1` (`0.75` = `75%`). Defaults to `1` for vehicles without fuel capacity.

#### `setHealth(health)`
Updates the vehicle engine health display.
- `health` (`number`): Engine health divided by `1000` (normally `0` to `1`, though heavily damaged vehicles in GTA V can dip slightly below `0` — clamp to `[0, 1]` when rendering bars or percentages). Below `0.2`, the vehicle is totalled.

#### `setHeadlights(state)`
Updates the headlight status display.
- `state` (`number`): `0` = Off, `1` = Low Beam / On, `2` = High Beam.

#### `setLeftIndicator(state)`
Updates the left turn indicator state.
- `state` (`boolean`): `true` when left indicator is active, `false` otherwise.

#### `setRightIndicator(state)`
Updates the right turn indicator state.
- `state` (`boolean`): `true` when right indicator is active, `false` otherwise. When both left and right are `true`, hazard lights are active.

#### `setSeatbelts(state)`
Updates the seatbelt status display.
- `state` (`boolean`): `true` when fastened, `false` when unfastened.

#### `setOdometer(distance)`
Updates the odometer reading.
- `distance` (`number`): Cumulative vehicle mileage in **miles** (e.g., `123.4`).

---

## Local Testing

No build step or server is required to preview your speedometer:

1. Open `index.html` directly in your browser (or serve the folder with any local static server).
2. Open **DevTools → Console** (`F12`) and run a test snippet:

```javascript
setEngine(true);
setLocked(true);
setSpeedMode(1);       // 0 = KMH, 1 = MPH, 2 = Knots
setSpeed(25);          // 25 m/s (~56 MPH)
setRPM(0.65);          // 65% RPM (0 to 1)
setFuel(0.75);         // 75% fuel
setHealth(0.9);        // 90% health
setGear(3);            // 3rd gear
setHeadlights(1);      // Low beam on
setLeftIndicator(true);
setRightIndicator(false);
setSeatbelts(true);
setOdometer(123.4);    // 123.4 Miles
```

Test hazard lights (`setLeftIndicator(true); setRightIndicator(true);`), unlocking (`setLocked(false);`), and switching units (`setSpeedMode(0);` / `setSpeedMode(2);`) to verify your UI handles every state cleanly.

---

## Customization & Hosting Guide

### Important Rules
- **Keep callbacks in global scope**: The game client calls `setSpeed(...)`, `setLocked(...)`, etc. via `eval()` on your page's `window`. If you use `<script type="module">` or a bundler (Vite, Webpack, React, Vue), explicitly attach each callback to `window` (e.g., `window.setSpeed = setSpeed;`).
- **Keep the page background transparent**: Always keep `body { background-color: transparent !important; }` so the game world renders behind your speedometer.
- **Display-only sandbox**: The game client restricts custom speedometer browsers with `setAllowedEvents(['none'])`, meaning `mp.trigger` and `mp.events.call` cannot interact with the game. Use `localStorage` if you want to save user preferences (position, scale, accent color, unit override).
- **Relative asset paths**: Reference CSS/JS/images with relative paths (`styles.css`, `script.js`) so your speedometer works on both root domains (Cloudflare Pages) and subpath URLs (GitHub Pages).

### Hosting & HTTP Headers (`_headers`)
Deploy the static files over **HTTPS** (e.g., [Cloudflare Pages](https://pages.cloudflare.com/) or [GitHub Pages](https://pages.github.com/)).

Because the JGV:RP client embeds your custom speedometer in an `<iframe>` and pushes updates with `eval()`, your host's HTTP headers **must not** block framing or `eval()`:
- Do **not** send `X-Frame-Options: DENY` or `X-Frame-Options: SAMEORIGIN`.
- If you send a `Content-Security-Policy` header, `script-src` **must** include `'unsafe-eval'` (and do not restrict `frame-ancestors` to `'none'` or `'self'`).

The included `_headers` file is preconfigured for Cloudflare Pages.

---

## Dependencies

- Modern Chromium-based browser (FiveM NUI / RAGE:MP CEF)
- Zero external runtime dependencies
