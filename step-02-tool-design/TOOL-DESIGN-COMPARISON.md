# Bad and good tool design

`src/bad-example.ts` has a bad version of the notes tool. It is never added to the server. It is only here for this comparison.

## The bad version

`notes(data: string)` returns the same string back.

One tool does everything: create, list, get and delete. There is no description. The only input is a free string. The result has no shape. There are no annotations.

## The good version

Four tools, one job each.

| Tool | What it does | Input | Annotation |
| --- | --- | --- | --- |
| `create_note` | Save a note | `title` 1 to 120, `body` 1 to 4000 | not read only |
| `list_notes` | List summaries | `limit` 1 to 50, `cursor` | `readOnlyHint` |
| `get_note` | Read one note | `id` | `readOnlyHint` |
| `delete_note` | Delete one note | `id` | `destructiveHint` |

Each one returns `structuredContent` that matches an `outputSchema`, plus a short text summary.

## Why the good version is picked more often

1. The model picks tools by name and description, not by code. A tool called `notes` with no description does not say when to use it. `create_note` does.
2. Some clients search tool names for the user's words. claude.ai can show only the tools that match. A vague name like `notes` may never match. `create_note` and `list_notes` use words users type.
3. A loose `data: string` makes the model guess the structure. Typed fields with limits fail early and clearly.
4. Without annotations the host cannot protect the user. `delete_note` is marked `destructiveHint`, so the host can ask first. `list_notes` is `readOnlyHint`, so it can run without a prompt.
5. A shaped result works for the model and for a UI. `structuredContent` gives a widget fields it can read, and the text summary stays readable.
6. Errors should be recoverable. When an id does not exist, `get_note` tells the model to use `list_notes`. It does not return opaque text.
