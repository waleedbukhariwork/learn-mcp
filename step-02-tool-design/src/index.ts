import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";
import { env } from "cloudflare:workers";

// Notes live in Workers KV, not in memory: Cloudflare may answer the next call
// from a different copy of the Worker, so anything kept in module memory can
// vanish between calls.
const NOTE_PREFIX = "note:";
const noteKey = (id: string) => `${NOTE_PREFIX}${id}`;

type Note = { id: string; title: string; body: string; createdAt: string };

const NoteOutput = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  createdAt: z.string(),
});

const NoteSummaryOutput = z.object({
  id: z.string(),
  title: z.string(),
  createdAt: z.string(),
});

const ListOutput = z.object({
  notes: z.array(NoteSummaryOutput),
  hasMore: z.boolean(),
  cursor: z.string().optional(),
});

const DeleteOutput = z.object({
  id: z.string(),
  title: z.string(),
});

const notFound = (id: string) => ({
  isError: true as const,
  content: [
    {
      type: "text" as const,
      text: `No note has the id "${id}". Call list_notes to find the right note, then try again.`,
    },
  ],
});

const createServer = () => {
  const server = new McpServer(
    { name: "learn-mcp-step-02", version: "0.2.0" },
    {
      instructions:
        "Account notes for sales reps. Use create_note to save a note, list_notes to see recent notes, get_note to read one in full, and delete_note to remove one. Notes persist in Cloudflare KV, so they survive across requests.",
    },
  );

  server.registerTool(
    "create_note",
    {
      title: "Create note",
      description:
        "Save a new account note for a sales rep, such as a call summary or a follow-up. Use this when the user wants to record something new. Returns the new note's id.",
      inputSchema: z.object({
        title: z
          .string()
          .min(1)
          .max(120)
          .describe("Short title for the note, for example 'Call with Karachi Foods'."),
        body: z
          .string()
          .min(1)
          .max(4000)
          .describe("The note's full text, for example what was discussed and what to do next."),
      }),
      outputSchema: NoteOutput,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async ({ title, body }) => {
      const note: Note = {
        id: crypto.randomUUID(),
        title,
        body,
        createdAt: new Date().toISOString(),
      };
      await env.NOTES.put(noteKey(note.id), JSON.stringify(note));
      return {
        content: [
          { type: "text", text: `Created note "${note.title}" with id ${note.id}.` },
        ],
        structuredContent: note,
      };
    },
  );

  server.registerTool(
    "list_notes",
    {
      title: "List notes",
      description:
        "List saved account notes as short summaries. Use this when the user asks what notes exist or wants to find one. Follow with get_note to read a note in full.",
      inputSchema: z.object({
        limit: z
          .number()
          .int()
          .min(1)
          .max(50)
          .default(10)
          .describe("How many notes to return, from 1 to 50. Defaults to 10."),
        cursor: z
          .string()
          .optional()
          .describe("Pass the cursor from a previous list_notes result to get the next page."),
      }),
      outputSchema: ListOutput,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ limit, cursor }) => {
      const page = await env.NOTES.list({ prefix: NOTE_PREFIX, limit, cursor });

      const rows = await Promise.all(
        page.keys.map(async (key) => {
          const raw = await env.NOTES.get(key.name);
          if (!raw) return null;
          const note = JSON.parse(raw) as Note;
          return { id: note.id, title: note.title, createdAt: note.createdAt };
        }),
      );
      const notes = rows.filter(
        (row): row is { id: string; title: string; createdAt: string } => row !== null,
      );

      const lines = notes
        .map((note) => `- ${note.title} (id: ${note.id})`)
        .join("\n");

      return {
        content: [
          {
            type: "text",
            text:
              notes.length === 0
                ? "There are no notes yet. Use create_note to add one."
                : `Notes${page.list_complete ? "" : " (first page, more available)"}:\n${lines}`,
          },
        ],
        structuredContent: {
          notes,
          hasMore: !page.list_complete,
          cursor: page.list_complete ? undefined : page.cursor,
        },
      };
    },
  );

  server.registerTool(
    "get_note",
    {
      title: "Get note",
      description:
        "Read one account note in full by its id. Use this when the user wants the details of a specific note. Get the id from list_notes.",
      inputSchema: z.object({
        id: z.string().min(1).describe("The id of the note to read, from list_notes."),
      }),
      outputSchema: NoteOutput,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ id }) => {
      const raw = await env.NOTES.get(noteKey(id));
      if (!raw) return notFound(id);

      const note = JSON.parse(raw) as Note;
      return {
        content: [{ type: "text", text: `${note.title}\n\n${note.body}` }],
        structuredContent: note,
      };
    },
  );

  server.registerTool(
    "delete_note",
    {
      title: "Delete note",
      description:
        "Permanently delete one account note by its id. This cannot be undone, so confirm the note with the user before calling it.",
      inputSchema: z.object({
        id: z.string().min(1).describe("The id of the note to delete, from list_notes."),
      }),
      outputSchema: DeleteOutput,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ id }) => {
      const raw = await env.NOTES.get(noteKey(id));
      if (!raw) return notFound(id);

      const note = JSON.parse(raw) as Note;
      await env.NOTES.delete(noteKey(id));

      return {
        content: [{ type: "text", text: `Deleted note "${note.title}" (${note.id}).` }],
        structuredContent: { id: note.id, title: note.title },
      };
    },
  );

  return server;
};

const handler = createMcpHandler(createServer);

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    return handler(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
