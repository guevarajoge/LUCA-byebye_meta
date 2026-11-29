---
name: experimental-check
description: Check an Experimental sketch (currently B · Resonance) in headless Chrome, fix what fails and rerun, then commit and tag. Use at every Experimental save point, after the careful pass, or when the user asks to test, check or save a sketch.
---

# Experimental check

Automated checks for `experimental/resonance.html` with [check-resonance.js](check-resonance.js): counts 4/7/10/5 = 26, each group reaching only its own stop, the 5 "no" staying, 21 at the alternative, mouse, keyboard only (arrows, space hold, M), touch at 360 px, figures inside the window, no horizontal scroll, no console errors, and a frame-rate reading.

## 1. Tools (once per machine)

`puppeteer-core` drives the installed Chrome and is not a project dependency. Install it in the scratchpad (version 19 works with Node 14):

```sh
T=<scratchpad>/tools
mkdir -p "$T" && (cd "$T" && npm init -y >/dev/null && npm i puppeteer-core@19.11.1 --silent)
```

## 2. Run

The user's `node serve.js` is usually running on port 8080 (`curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/experimental/resonance.html` gives 200). If not, start it in the background and stop it afterwards.

```sh
mkdir -p <scratchpad>/shots
NODE_PATH=<scratchpad>/tools/node_modules node .claude/skills/experimental-check/check-resonance.js http://localhost:8080/experimental/resonance.html <scratchpad>/shots
```

Each line prints PASS, FAIL or INFO; the exit code is 1 if anything failed. Then look at the screenshots in `<scratchpad>/shots` for overlaps and text off the edge.

## 3. Fix and rerun, up to 3 rounds

If something fails, find the cause (log what the page receives before changing the sketch; a FAIL can come from the script), fix it, and rerun. After 3 rounds with failures left, stop: do not commit, and tell the user plainly what still fails.

If the sketch's behaviour changed on purpose (new stops, new counts), update the script's expectations instead, and say so.

## 4. Commit and tag

Only when everything passes. No need to ask (user's decision, 29 Nov). Stage only the files you changed (another chat may be working), add the one-line PLAN.md note, commit as `experimental-vX.Y.Z: <concrete change>` and add the annotated tag with the same text. Patch for tuning and fixes, minor for a new technique. Do not push unless the user says "push".

## 5. Report

Yes/no lines with evidence, the frame rate (headless is software rendering, so it is only indicative; the user can press F on the page), and the commit and tag.
