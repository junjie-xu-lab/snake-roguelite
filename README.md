# Snake Roguelite

Snake Roguelite is a short-session survival action game that turns classic snake movement into a compact roguelite build challenge. Steer a segmented serpent, collect energy, choose an evolution every level, survive escalating enemy combinations, and defeat both bosses before the arena overwhelms you.

## Play Online

Play the current release at **https://junjie-xu-lab.github.io/snake-roguelite/**.

The game needs no account, server, database, or API key. After the first successful load, install it from Edge or Chrome for offline play.

## Screenshots

![Snake Roguelite main menu](docs/screenshots/main-menu.png)

![Snake Roguelite combat](docs/screenshots/combat.png)

## Features

- A complete 8–12 minute survival run with explicit victory and defeat conditions.
- Three distinct serpents: the durable Vanguard, mobile Swift, and skill-focused Arcanist.
- Fifteen upgrades with five functional levels and prerequisite-aware three-choice rolls.
- Chasers, dashers, shooters, tanks, swarms, splitters, affixed elites, and two mechanically different bosses.
- Data-driven characters, upgrades, enemies, drops, difficulties, and timed wave composition.
- Fixed 60 Hz simulation separated from React UI and high-frequency Canvas rendering.
- Keyboard and touch controls, active dash, pause, saved records, procedural sound, and reduced-motion support.
- Complete English and Simplified Chinese UI that can switch during a run without resetting it.
- Installable, auto-updating, offline-ready PWA.

## Gameplay

Choose a serpent and difficulty, then enter the arena. Movement is continuous: steer to avoid contact, collect cyan experience crystals, and use the short invulnerability window after a hit to escape. Each level pauses combat and offers three valid evolutions. A charging boss arrives near the midpoint; the final multi-pattern boss begins the last phase. Defeat the final boss to win. Losing all health ends the run.

## Characters

| Character | Identity | Strength | Trade-off |
| --- | --- | --- | --- |
| Vanguard | Armored bulwark | High health and damage reduction | Lower movement speed |
| Swift | Mobile collector | High speed, pickup range, and critical chance | Lower health |
| Arcanist | Skill striker | Higher base damage and faster attacks | Average durability |

## Skills

Orbit Blades, Forward Shot, Chain Lightning, Frost Trail, Blast Nova, Poison Bite, Shield, Magnet, Dash, Regeneration, Critical Focus, Split Shot, Piercing, Haste, and Growth each have five functional upgrade levels. Split Shot and Piercing require Forward Shot. When no valid skill remains, the game supplies a real healing, score, or movement reward instead of a dead choice.

## Enemies

The roster includes direct Chasers, telegraphed Dashers, spacing Shooters, durable Tanks, fast Swarms, death-splitting Splitters, and affixed Elites. The mid-run Brood Charger alternates pursuit, telegraphed charges, and summons. The final Null Serpent changes phase below half health, firing larger radial patterns and adding pressure enemies.

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Steer | WASD or arrow keys | Drag the virtual joystick |
| Dash | Space | Tap DASH |
| Pause | Escape or P | Tap the pause button |

Immediate reverse input is rejected to preserve coherent snake movement.

## PWA and Offline Use

The generated web app manifest supplies standard and maskable icons. A Workbox service worker precaches production assets, automatically updates in the background, and serves the app shell offline after the first successful visit. Use the in-game **Install app** entry or the browser installation menu in Edge/Chrome.

## Local Development

Requirements: Node.js 20 or newer and npm.

```powershell
git clone https://github.com/junjie-xu-lab/snake-roguelite.git
cd snake-roguelite
npm install
npm run dev
```

Open the URL printed by Vite. No environment variables are required.

## Testing

```powershell
npm test
npm run build
```

The Vitest suite covers fixed-step consistency, reverse prevention, body following, collision and invulnerability, XP thresholds, upgrade eligibility and effects, combat mechanics, wave progression, boss phases, one-time rewards, pause, endings, and versioned storage recovery.

## Production Build

```powershell
npm run build
npm run preview
```

The optimized output is written to `dist/` and uses `/snake-roguelite/` as its public base path.

## GitHub Pages Deployment

Push `main` to GitHub. The workflow in `.github/workflows/deploy-pages.yml` installs dependencies, runs tests, builds the production bundle, and deploys `dist/` through GitHub Actions. In repository settings, select **GitHub Actions** as the Pages source.

## Project Structure

```text
src/components/       React menus, HUD, dialogs, and touch controls
src/game/audio/       Procedural Web Audio feedback
src/game/core/        Fixed-step engine, rules, math, and storage
src/game/data/        Characters, skills, enemies, drops, and waves
src/game/render/      DPR-aware Canvas renderer
src/hooks/            React-to-engine lifecycle bridge
src/i18n/             English and Simplified Chinese resources
tests/                Deterministic engine and storage tests
docs/                 Release notes, checklist, and screenshots
public/               PWA icons and favicon
```

## FAQ

**Does the game upload progress?**  
No. Settings and records stay in versioned `localStorage` in the current browser.

**Why is Dash locked at the start?**  
Dash is an evolution. Choose it on level-up, then use Space or the touch button when its cooldown is ready.

**Can I play offline without installing?**  
Yes after a successful first visit, but installing provides the most reliable standalone experience.

**Why did a direction key appear to do nothing?**  
The game rejects an immediate 180-degree reverse. Turn through a perpendicular direction first.

## Roadmap

- Additional boss patterns and challenge modifiers.
- Optional local gamepad support.
- More build-history detail and accessibility presets.

## Author

Created and maintained by [junjie-xu-lab](https://github.com/junjie-xu-lab).

## License

Released under the [MIT License](LICENSE). Copyright (c) 2026 junjie-xu-lab.
