# Session Timeline

Drop a Claude Code transcript and see where the session spent its time: the model working, each kind of tool call, and the stretches where it was waiting for you.

**Live:** https://thiraphat-ps-dev.github.io/session-timeline/

## What it shows

- **Timeline** — one lane per activity (Model, Read, Edit, Shell, Web, Agents, Other) with every tool call as a bar, your prompts as dots on the top lane, and waits shaded. Hover a bar for the tool, what it was called with, how long it took and whether it failed.
- **Collapsed waits** — a pause longer than two minutes is squeezed to a fixed width and labelled with its length, so an overnight gap does not flatten the rest. Turn it off to see true proportions. Zoom up to 16× and scroll sideways for dense sessions.
- **Totals** — session length, active time, time waiting for you, prompts, tool calls and failures, output tokens.
- **Tables** — time by activity, the tools that took the most time, and the longest individual calls. Everything in the chart is also in a table.

There is a built-in sample session if you want to look before finding a file.

## Where the files are

Claude Code writes one `.jsonl` file per session to `~/.claude/projects/<project>/<session-id>.jsonl`.

## How the time is counted

- A **tool call** runs from the message that requested it to the message carrying its result. That includes any time the call sat waiting for a permission prompt, because the transcript does not separate the two.
- **Waiting for you** is the gap before each prompt you typed, plus any silence longer than ten minutes while no tool was running.
- **Model** is everything else: time that is neither a wait nor inside a tool call.
- Tool calls can run in parallel, so per-activity times can add up to more than the active time.
- A tool call with no result in the file (an interrupted session) is left out and reported under the drop area.

## Privacy

A transcript contains your prompts, file contents and command output, so the page is built to keep it on your machine:

- everything runs in the browser — there is no backend
- a Content-Security-Policy of `default-src 'none'` blocks every network request the page could make
- nothing is written to `localStorage` or anywhere else

## Caveat

The transcript format is not a documented API. This reads the fields current Claude Code releases write (`type`, `timestamp`, `message.content` with `tool_use` / `tool_result` blocks, `message.usage`) and ignores lines it does not recognise, but a future release may change them.

Not affiliated with Anthropic.

## Usage

Open the live link above, or download `index.html` and open it directly — it has no dependencies and no build step.

## License

MIT
