# Step 02 — Designing Good Tools

**Done when:** the notes toolset (`create_note`, `list_notes`, `get_note`, `delete_note`) works in Claude from the deployed `/mcp` URL, the notes persist in Workers KV, and the tools are annotated correctly.

Live MCP URL: https://learn-mcp-step-02.waleedbukhari-work.workers.dev/mcp

## What this is

Step 1's demo tools are replaced with a small notes toolset for sales reps:

| Tool | Job | Annotations |
| --- | --- | --- |
| `create_note` | Save a new note (`title` 1–120, `body` 1–4000) | `readOnlyHint: false` |
| `list_notes` | List short summaries (`limit` 1–50, `cursor`) | `readOnlyHint: true` |
| `get_note` | Read one note in full by `id` | `readOnlyHint: true` |
| `delete_note` | Permanently remove a note by `id` | `destructiveHint: true` |

Notes are stored in a Workers KV namespace bound as `NOTES`, not in the Worker's memory. Cloudflare may answer the next call from a different copy of the Worker, so memory would lose notes; KV is readable from every copy. KV is eventually consistent (a write can take up to a minute to reach other regions), which is fine for notes.

Each tool returns `structuredContent` matching an `outputSchema`, plus a short text summary. A missing note returns a recoverable error that tells the model to use `list_notes`, instead of opaque text.

`src/bad-example.ts` holds a deliberately bad version (vague name, no description, one loose field, no annotations), compared in `TOOL-DESIGN-COMPARISON.md`.

## How to run, test and deploy

```bash
npm install
npm run typecheck
npm run dev            # http://localhost:8787/mcp
npx wrangler deploy
```

KV namespace: `learn-mcp-step-02-notes` (binding `NOTES`).

## Test prompts (tool selection)

1. "Save a note: called Ali at Karachi Foods, wants a price list on Friday."
2. "What notes do I have?"
3. "Show me the full text of the note about the price list."
4. "Delete the note about Karachi Foods."
5. "Did we ever talk to Lahore Traders?"

## Practice questions

Practice: 1 B, 2 A, 3 C, 4 D, 5 A, 6 B, 7 D, 8 A, 9 C, 10 D

## Reflection

- What I learned: the model reads a tool's text `content`, not its `structuredContent` (that is for widgets). My `list_notes` returned only a count in text, so Claude could not see the notes until I put the titles and ids in the text.
- What was hard, and how I got past it: `instructions` belongs in `McpServer`'s options, not its server info, which failed the typecheck until I checked the installed SDK types. I also learned that `NODE_ENV=production` makes npm skip dev dependencies.
- What I will learn next on my own: how annotations change a host's confirmation behaviour, and how to shape output that serves both the model and a UI.

## Status

- Claude Desktop: tested locally with curl; connector screenshot pending.
- ChatGPT connector and `chatgpt.png`: still pending.
