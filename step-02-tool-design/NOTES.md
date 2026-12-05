# Step 02: Designing Good Tools

Done when: the four notes tools work in Claude from the deployed `/mcp` URL, notes are saved in Workers KV, and each tool has the right annotation.

Live MCP URL: https://learn-mcp-step-02.waleedbukhari-work.workers.dev/mcp

## What this is

Step 1 had two demo tools. This step replaces them with a small notes toolset for sales reps.

| Tool | What it does | Annotation |
| --- | --- | --- |
| `create_note` | Save a note. `title` 1 to 120 chars, `body` 1 to 4000 chars. | not read only |
| `list_notes` | List short summaries. `limit` 1 to 50, optional `cursor`. | `readOnlyHint` |
| `get_note` | Read one note in full by `id`. | `readOnlyHint` |
| `delete_note` | Delete one note by `id`. Cannot be undone. | `destructiveHint` |

Notes are saved in a Workers KV namespace called `NOTES`. They are not kept in the Worker memory. Cloudflare can send the next request to a different copy of the Worker, so memory would lose the notes. KV is shared by every copy. KV is eventually consistent, so a new note can take up to a minute to show in another region. That is fine for notes.

Each tool returns `structuredContent` that matches an `outputSchema`, plus a short text summary. If a note is missing, `get_note` returns a clear error and tells the model to use `list_notes`.

`src/bad-example.ts` has a badly designed tool for the comparison. It is never added to the server. See `TOOL-DESIGN-COMPARISON.md`.

## How to run, test and deploy

```bash
npm install
npm run typecheck
npm run dev            # http://localhost:8787/mcp
npx wrangler deploy
```

KV namespace: `learn-mcp-step-02-notes`, binding `NOTES`.

## Test prompts

1. "Save a note: called Ali at Karachi Foods, wants a price list on Friday."
2. "What notes do I have?"
3. "Show me the full text of the note about the price list."
4. "Delete the note about Karachi Foods."
5. "Did we ever talk to Lahore Traders?"

## Practice questions

Practice: 1 B, 2 A, 3 C, 4 D, 5 A, 6 B, 7 D, 8 A, 9 C, 10 D

## Reflection

- What I learned: the model reads the text content of a tool result, not `structuredContent`. `structuredContent` is for widgets. My `list_notes` only sent a count, so Claude could not see the notes. I put the titles and ids in the text to fix it.
- What was hard, and how I got past it: `instructions` goes in the second argument of `McpServer`, not the first. The typecheck failed until I checked the installed SDK types. I also learned that `NODE_ENV=production` makes npm skip dev dependencies.
- What I will learn next on my own: how annotations change confirmation prompts, and how to shape output for both the model and a UI.

## Status

- Claude: works. Screenshot saved as `claude.png`.
- ChatGPT: not connected yet. `chatgpt.png` is still pending.
