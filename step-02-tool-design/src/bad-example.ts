import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// Deliberately bad design, kept for the comparison in TOOL-DESIGN-COMPARISON.md.
// It is exported but never registered on the real server.
// Problems: one vague tool for every action, no description, one loose string
// field, no output shape, no annotations, and no recoverable errors.
export function registerBadNotesTool(server: McpServer) {
  server.registerTool(
    "notes",
    {
      inputSchema: z.object({ data: z.string() }),
    },
    async ({ data }) => ({
      content: [{ type: "text", text: data }],
    }),
  );
}
