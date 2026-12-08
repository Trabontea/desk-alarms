# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"Desk Break Alarms": a static single-page site (plain HTML/CSS/ES modules, no framework) with two countdowns, stand up every 45 min and drink water every 60 min. When a countdown hits zero it plays a Web Audio alarm and opens a `<dialog>`. Vite builds it; it deploys to GitHub Pages.

## Commands

```bash
npm run dev                          # Vite dev server (opens browser)
npm run build                        # build to dist/
npm run preview                      # serve dist/
npm test                             # vitest run (all tests once)
npm run test:watch                   # vitest watch mode
npx vitest run tests/timer.test.js   # a single test file
npx vitest run -t "rings at 45 min"  # tests whose name matches
```

There is no linter configured. Opening `index.html` via `file://` does not work (ES modules); use the dev server.

## Architecture

### HTML partials

`index.html` is just the layout. It pulls in pieces from `partials/` with `<include src="..." attr="value" />` tags. Inside a partial, `{{ attr }}` is replaced by the matching attribute, and a missing one throws an error. Paths resolve relative to the file that contains the tag, and partials can be nested. The expansion is in `build/html-includes.js`, and two places use it:
- the `htmlIncludes()` Vite plugin in `vite.config.js` (`transformIndexHtml` with `order: 'pre'`, plus a `hotUpdate` that triggers a full page reload when a partial changes)
- `loadIndexHtml()` in `tests/setup.js`

So the tests always see the expanded page. To get the real markup, read the partials, not the raw `index.html`. Don't write a literal include tag in an HTML comment, because the regex would expand it.

### JS modules

`js/main.js` is the only module with side effects. On import it reads the DOM, builds one `alarm` object per `ALARMS` entry (`{config, countdown, card, dialog, stopSound}`), wires up the buttons, and runs a `setInterval(tick, TICK_MS)` loop. Each tick checks `countdown.isDue(now)` → `ring()`, then calls `render()`. All the other modules are pure or narrowly scoped, so tests can drive them directly:

- `config.js`: the single source of settings. Each `ALARMS[i].id` must match `#timer-<id>` (card) and `#dialog-<id>` (popup, containing a `[data-dismiss]` button) in `index.html`. `tests/config.test.js` checks this, so adding an alarm means adding an `ALARMS` entry and two `<include>` tags in `index.html` (`timer-card.html` and `popup.html`). The minute values are also written as text in those include attributes and need to be updated by hand.
- `timer.js` (`Countdown`): no DOM. While running it stores an absolute `endAt` timestamp, and while stopped it stores `remaining`, so background-tab timer throttling does not cause drift. Every method takes an optional `now` so it can be tested deterministically. `state` is derived: `idle | running | paused | ringing`.
- `ui.js`: renders state onto the DOM. A card's `data-state` attribute drives the CSS styling. The progress ring is an SVG with `pathLength=100`, so `strokeDashoffset` is the elapsed percentage.
- `attention.js`: extra signals while ringing. `renderAttention(messages, now)` is called in `render()` *after* `renderTabTitle` and overrides the title while anything rings, flashing title and favicon (a data-URI red SVG) on 1 s phases derived from `now`. It restores the original favicon href, saved in `data-normal-href`, when nothing rings. `startVibration` and `stopVibration` are called from `ring()` and `dismiss()`. The popup backdrop pulse is CSS only (`.popup[open]::backdrop`).
- `sound.js`: Web Audio, no audio files. `initAudio()` must be called from a user gesture (the Start click). `startAlarmSound(tone)` returns a stop function.
- `notifications.js`: optional desktop notifications. Permission is requested on Start.
- `theme.js`: dark is the default, and light is shown as `data-theme="light"` on `<html>`. An inline script in `index.html` applies the saved theme (`localStorage` key `theme`) before first paint, and this module only handles the toggle.

App-level state (`idle | running | paused`) lives in `main.js` and is separate from each `Countdown`'s own state. Dismissing an alarm (Done button or Esc via the dialog `cancel` event) calls `countdown.restart(appState === 'running')`.

## Tests

Vitest + jsdom (`vite.config.js` holds the test config; `restoreMocks` and `unstubGlobals` are on).

- `tests/setup.js` polyfills `HTMLDialogElement.showModal/close` (jsdom lacks them) and exports `loadIndexHtml()`, which injects the real `index.html` body into the test document.
- `tests/main.test.js` is an integration test. It mocks `sound.js` and `notifications.js`, pins the alarm durations to 45/60 via `vi.mock('../js/config.js')` (so shortening durations for manual testing does not break it), uses fake timers, and re-imports `main.js` after `vi.resetModules()` in each test, because `main.js` wires itself up on import.
- Time is advanced with `vi.setSystemTime(...)` plus `vi.advanceTimersByTime(TICK_MS)`, because countdowns read `Date.now()` rather than counting ticks.

## Build / deploy

`vite.config.js` sets `base: './'` so asset paths work under any GitHub Pages repo subpath. `.github/workflows/deploy.yml` runs `npm ci`, `npm test`, and `npm run build` on every push to `main`, and a failing test blocks the deploy.
