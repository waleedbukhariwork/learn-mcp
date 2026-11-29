import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

const createServer = () => {
  const server = new McpServer(
    { name: "learn-mcp-step-01", version: "0.1.0" },
    {
      instructions:
        "Use greet to say hello to a person by name, and get_time for the current time in a named time zone.",
    },
  );

  server.registerTool(
    "greet",
    {
      description: "Return a friendly greeting for a person's name.",
      inputSchema: {
        name: z.string().min(1).describe("The person's name"),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ name }) => ({
      content: [{ type: "text", text: `Hello, ${name}!` }],
    }),
  );

  server.registerTool(
    "get_time",
    {
      description:
        "Return the current date and time, optionally in an IANA time zone such as Asia/Karachi.",
      inputSchema: {
        timezone: z
          .string()
          .optional()
          .describe("IANA time zone, e.g. Asia/Karachi. Defaults to UTC."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ timezone }) => {
      const tz = timezone ?? "UTC";
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          dateStyle: "full",
          timeStyle: "long",
          timeZone: tz,
        }).format(new Date());
        return { content: [{ type: "text", text: `It is ${formatted} (${tz}).` }] };
      } catch {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Unknown time zone: ${tz}. Use an IANA name such as Asia/Karachi.`,
            },
          ],
        };
      }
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
