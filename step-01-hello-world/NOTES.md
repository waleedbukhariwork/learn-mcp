# Step 01 — Hello World

**Done when:** `greet` and `get_time` work in Claude and ChatGPT from the deployed `/mcp` URL.

Live MCP URL: https://learn-mcp-step-01.waleedbukhari-work.workers.dev/mcp

## What this is

A minimal remote MCP server on Cloudflare Workers, written in TypeScript and served over Streamable HTTP at `/mcp`. It exposes two tools:

- `greet` — takes a required `name` and returns `Hello, <name>!`
- `get_time` — takes an optional IANA `timezone` (defaults to UTC) and returns the current date and time; an unknown zone returns a recoverable error rather than throwing.

It uses Cloudflare's stateless `createMcpHandler` (`agents/mcp/server`) with MCP SDK v2. The handler is created once at module level; for every request the factory `createServer()` builds a fresh `McpServer` and registers the tools. Nothing about a request is kept in module scope, which is what makes the server safe behind a load balancer.

## How to run, test and deploy

```bash
npm install          # install dependencies
npm run typecheck    # wrangler types && tsc
npm run dev          # local server on http://localhost:8787
npx wrangler deploy  # deploy to Cloudflare Workers
```

Test locally with the MCP Inspector (Streamable HTTP, `http://localhost:8787/mcp`), or with curl:

```bash
curl -s https://learn-mcp-step-01.waleedbukhari-work.workers.dev/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
```

## What I learned / what I'd do differently

- `McpServer` takes `(serverInfo, options)`. `instructions` belongs in the options object, not in the server info — that was the first typecheck error.
- The handler is created once; the server is built per request. That is the whole idea of a stateless MCP server.
- `readOnlyHint: true` is not cosmetic: clients such as ChatGPT treat tools without it as write actions and ask for confirmation.
- Next time, connect both clients before taking screenshots, so `claude.png` and `chatgpt.png` are captured in one pass.

## Status

- Claude Desktop: works (`claude.png` committed).
- ChatGPT connector and `chatgpt.png`: still pending.
