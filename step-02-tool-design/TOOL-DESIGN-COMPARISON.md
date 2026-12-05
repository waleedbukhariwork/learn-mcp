# Bad vs good tool design

`src/bad-example.ts` holds a deliberately bad version of the notes tool. It is never
registered on the server; it exists only for this comparison.

## The bad version

```
notes(data: string) -> the same string back
```

One tool does everything: create, list, get and delete. There is no description, the
only field is a free string, the result has no shape, and there are no annotations.

## The good version

Four tools, each with one job:

| Tool | Description tells the model when to use it | Schema | Annotations |
| --- | --- | --- | --- |
| `create_note` | save a new note | `title` (1–120), `body` (1–4000) | not read-only |
| `list_notes` | see notes / find one | `limit` (1–50), `cursor?` | `readOnlyHint` |
| `get_note` | read one note in full | `id` | `readOnlyHint` |
| `delete_note` | remove one note, irreversible | `id` | `destructiveHint` |

Each returns `structuredContent` that matches an `outputSchema`, plus a short text
summary.

## Why the good version is called correctly more often

1. **The model chooses tools from their names and descriptions, not the code.** A tool
   called `notes` with no description does not say when to use it. `create_note`, with
   a description that starts "Save a new account note…", does.
2. **Some clients search tools by the user's words.** claude.ai can load a connector's
   tools on demand and show only the matches. A vague name like `notes` may never be
   matched; `list_notes` or `create_note` uses words users actually type.
3. **A loose `data: string` forces the model to invent structure.** Typed fields with
   limits make an invalid call fail early and clearly, instead of silently storing junk.
4. **Without annotations the host cannot protect the user.** `delete_note` is marked
   `destructiveHint`, so the host can ask before running it, while `list_notes` is
   `readOnlyHint`, so it can run without a prompt.
5. **A shaped result is usable by both the model and the UI.** Returning
   `structuredContent` plus a text summary lets a widget read fields reliably and keeps
   the answer readable for a person.
6. **Errors can be recovered from.** When an id does not exist, `get_note` returns a
   message that says what to do next (`list_notes`), rather than opaque text the model
   misreads as the server being down.
