---
name: say-back
description: Before changing anything, say back in a few short lines how you understood the user's request and wait for their OK. Use when the user types /say-back, or asks "do you understand?", "reply first before changes" or similar.
---

# Say back

The user wants to make sure Claude follows before anything is changed.

1. Make no edits, commits or tool calls that change files. Reading files to understand is fine.
2. Reply in plain words, no jargon (no music or code terms unless the user used them):
   - 3 to 5 short bullets: what you think they want, as concrete as possible (what appears where, what changes, what stays).
   - If something in the request is unclear or doesn't match the data, ask about it in one line.
3. End by asking: "Is that right?"
4. Wait. Only make the change after the user says yes or corrects you. If they correct you, say back the corrected version only if it changed a lot; otherwise go ahead.
