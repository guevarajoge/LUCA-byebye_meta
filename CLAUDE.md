# Bye Bye Meta

A LUCA Brussels Master's project built with HTML, CSS, vanilla JavaScript and p5.js. The user knows these tools and is learning to develop with coding agents.

At the start of a session, read [handover.md](handover.md) for where work left off and [PLAN.md](PLAN.md) for decisions and progress.

## Survey data

- Never commit, publish or serve the raw survey CSV and JSON exports. They are gitignored and hold individual responses.
- Publish only approved aggregate counts and quotes with permission. Keep the existing bracketed redactions.
- Ask before showing any new cross-tab or finding that links answers.

## Running and publishing

- Run `node serve.js` and open http://localhost:8080/leaving-together.html.
- GitHub Pages serves `main` → `/docs`. Leaving Together has a local copy and a `docs/` copy. Change both together and use relative URLs in `docs/`.
- Older versions stay online as frozen copies at `docs/vX.Y.0/`. The newest minor version has no frozen copy because the main page already shows it. When a new minor version with a visible change is released, freeze the one it replaces: run `git archive vX.Y.0 docs/index.html docs/leaving-meta.html docs/leaving-together.css docs/leaving-together.js | tar -x --strip-components=1 -C docs/vX.Y.0` (for v0.9.0 also add `docs/resonance.html docs/resonance.js`; from v0.10.0 on, add `docs/if-we-left-together.html docs/resonance.js`) (only the top-level files, so older version folders aren't nested inside) for the previous minor tag (replacing the forwarding `index.html` there), add the archive banner after `<body>` (copy it from an existing `docs/v*/index.html` and change the version number; from v0.5.0 on, the banner block also includes `<style>.versions { display: none; }</style>` to hide that copy's own versions line, whose relative links break in a subfolder), and add the link to the Earlier versions line in both `docs/index.html` (relative) and `leaving-together.html` (full Pages URL). Then put a forwarding `index.html` at `docs/<new version>/` (copy the one from the current newest version). Never edit a frozen copy beyond that banner.
- Since v0.10.0 the piece has two pages, linked by the same title navigation at the top of each: Leaving Together ("Would you leave Meta?") and **If we left together** (`if-we-left-together.html`, full screen, running `resonance.js`; both also in `docs/`). The main page ends with an invitation to the second. The sketch's source is `experimental/resonance.js`; copy it over unchanged, never edit the piece copy directly.
- Since v0.8.0 the piece includes everything built on Experimental (visual layers and the conclusions carousel). What "experimental" means from now on is not yet defined: ask the user before building anything on `experimental.html`.
- Experimental (`experimental.html`, `experimental.js`) is a local-only study page with its own version track: tags `experimental-vX.Y.Z`, minor for a new technique, patch for tuning and fixes, commit subjects `experimental-vX.Y.Z: <concrete change>`. It is not in `docs/` unless the user decides to publish it.
- Use Git tags (`v0.1.0` onward) to find versions. Commit IDs in older PLAN.md entries predate a history rewrite.

## How we work

- Work in small steps and explain important decisions in plain language.
- Do small, clear tasks directly. If a request is big or unclear, suggest running `/brief` first rather than guessing.
- After a multi-step workflow or a tricky fix, offer to save it as a skill in `.claude/skills/`.
- Suggest `/clear` when the user switches to an unrelated task. handover.md and PLAN.md carry the context forward.
- For small changes (text, styling, layout tweaks), edit and save without a browser check. When the user says "quick", make the edit and stop.
- Run the full browser check (the `browser-check` skill: counts, quote navigation, keyboard and pointer input, a narrow viewport) once before committing, and after any change to data, interaction or the release routine.
- Add one dated PLAN.md entry per release, covering its changes, not one per edit.
- Keep PNGs, PDFs and other heavy files (images, video, audio, design files, archives) out of commits. `.gitignore` covers the common types. If the public site needs an asset, ask first.
- Write commit subjects as `vX.Y.Z: <concrete change>`, for example `v0.3.0: Add navigation for 13 survey quotes`. Name what changed, not just "update" or "fixes". Add an annotated tag for the same version, with the subject text as its message. Bump the minor version for new features in the piece and the patch version for fixes, styling, tooling and docs.
- Check `git status` first and keep any uncommitted work.
- Experimental (`experimental/`): commit and tag save points without asking (user's decision, 29 Nov), after the `experimental-check` skill passes. Tuning-only changes (values, timings, colours, wording) get a quick save without the check (user's decision, 29 Nov). Stage only the files you changed, since another chat may be working at the same time.
- Ask before committing Leaving Together releases, discarding or publishing. Push only when the user says "push".
