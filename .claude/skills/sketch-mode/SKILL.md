---
name: sketch-mode
description: Fast local iteration on an Experimental sketch in experimental/. Edit and save only, no checks, commits or PLAN entries until the user says so. Use when the user types /sketch-mode or asks to iterate quickly on a sketch.
---

# Sketch mode

For fast, rough iteration on a sketch in `experimental/` (Resonance, Network, Weather or a new one). The user watches the page with live reload and asks for changes in short sentences.

## Setup (once per session)

- The user runs `node serve.js` and opens http://localhost:8080/experimental/<sketch>.html. Pages in `experimental/` reload by themselves on every save. If they don't, the server was started before live reload existed: ask the user to restart it.
- Any file in `experimental/` is served automatically. No `serve.js` entry is needed for new files.
- Press **P** on a sketch for the tuning sliders. "Copy values" puts a `const PARAMS = {...}` block on the clipboard. When the user pastes values, replace the PARAMS defaults with them.

## Rules while in sketch mode

- Edit and save only. Answer in one or two lines: what changed, and which PARAMS key to try if relevant.
- No browser checks, screenshots, headless runs, PLAN.md entries, handover updates, commits or tags unless the user asks.
- Quick and dirty code is fine. Put new tunable numbers in PARAMS and add a slider spec for them.
- Survey data rules still apply: only approved counts. The per-response links in `experimental/*.local.js` are gitignored and local only. Ask before any new cross-tab.
- Never touch `leaving-together.*` or `docs/`.

## Save points

When the user says "save this" (or similar): run the `experimental-check` skill (it fixes and reruns up to 3 times), then one commit and tag as a patch, `experimental-vX.Y.Z: <concrete change>`, with a one-line PLAN.md note. No need to ask before committing; never push unless the user says "push".

**Quick save** for tuning-only changes (PARAMS values, timings, colours, wording; no new behaviour, input or data): skip `experimental-check` and commit and tag straight away with the PLAN.md note (user's decision, 29 Nov). Anything that changes behaviour, input or data still gets the full check. If unsure which it is, run the check.

## Leaving sketch mode

Every few save points, and whenever the sketch starts to look finished, remind the user in one line: before it becomes the prototype, do the careful pass. That means cleaning up the code, running the full checks (counts, interaction with mouse, keyboard and touch, narrow viewport, frame rate on their machine, no console errors) and writing a proper PLAN.md entry. Then bump the minor version.
