# GitHub Release Checklist

## Repository

- [ ] Repository is public and named `snake-roguelite`.
- [ ] Description accurately identifies the project as an offline-ready browser survival roguelite.
- [ ] Default branch is `main` and branch protection is considered.
- [ ] No credentials, local caches, generated test artifacts, `node_modules`, or `dist` are tracked.
- [ ] MIT License is visible on the repository page.

## Quality

- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] English and Simplified Chinese menus and in-game UI were checked.
- [ ] Keyboard, touch controls, pause, dash, upgrades, bosses, win, loss, and restart were exercised.
- [ ] Desktop 1440×900 and mobile 390×844 have no page-level horizontal overflow.
- [ ] Browser console is free of application errors.
- [ ] Manifest, icons, service worker, install prompt, and offline reload were checked.

## Pages and Release

- [ ] GitHub Pages source is set to GitHub Actions.
- [ ] The deployment workflow completed successfully.
- [ ] The public game URL loads and the first meaningful screen renders.
- [ ] A tagged `v1.0.0` release uses the release notes draft.
- [ ] README screenshots match the current English interface.
