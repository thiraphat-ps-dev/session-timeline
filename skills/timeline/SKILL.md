---
name: timeline
description: Open a Claude Code session as a visual timeline in the browser, showing model time, tool calls by kind, failures, and the time spent waiting for the user. Use when the user asks to see, visualize or review where the time in this session (or another session) went.
argument-hint: "[session id or path to a .jsonl]"
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/timeline.mjs":*)
---

!`node "${CLAUDE_PLUGIN_ROOT}/scripts/timeline.mjs" --session "${CLAUDE_SESSION_ID}" "$ARGUMENTS"`

The command above built a Session Timeline page from a transcript and asked the system to open it in the default browser.

Tell the user in two or three short lines:
- which transcript it read and the path of the page it wrote, both from the output above;
- that the page opened in their browser, and that they can open the file again later;
- that the file holds the full transcript, prompts and tool output included, so it is for them and not for sharing.

If the output is an error instead, explain it in one line and suggest passing a session id or the path to a `.jsonl` file, for example `/session-timeline:timeline 1a2b3c4d-…`.
