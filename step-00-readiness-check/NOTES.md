# Step 00 — Readiness Check

Live `/mcp` URL: not applicable (this step deploys nothing).

## Tool versions

| Tool | Version |
| --- | --- |
| node | v24.22.3 |
| npm | 11.19.1 |
| git | 2.56.0 |
| wrangler | 4.169.0 |

Node 24 is required by the bootcamp (an LTS release). It is pinned **for this repo only** in `.mise.toml`, so the machine's other projects keep their own Node version.

## The seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Yes | Nothing — forked `panaversity/learn-mcp`, cloned my fork, set `upstream`, and exercised commit / tag / push in this step |
| 2. The terminal | Yes | Nothing — `node`, `npm`, `git` and `npx wrangler` all print versions |
| 3. Reading TypeScript | Yes (self-check) | Nothing |
| 4. HTTP, JSON and APIs | Yes | Nothing — tested with `curl -i https://api.github.com/repos/panaversity/learn-mcp`: status `200`, `content-type: application/json; charset=utf-8`, `"default_branch": "main"`; a missing repo returns `404` |
| 5. SQL basics | Yes (self-check) | Nothing |
| 6. Keeping secrets safe | Yes | Nothing — `.gitignore` excludes `.dev.vars`, `.dev.vars.*`, `.env`, `.env.*` (and allows `*.example`). Locally a Worker reads secrets from `.dev.vars`; in production from `wrangler secret put`. On a leaked key, rotate first |
| 7. Working with Claude in a Claude project | Yes | Nothing — own Claude Pro and ChatGPT accounts held; the live custom-connector test happens in Step 1 |

## Environment notes

- **Node:** pinned to 24 via `.mise.toml` (repo-local), because the global default is Node 22.
- **npm cache:** moved to `~/.npm-cache` (`npm config set cache`). The previous `~/.npm/_cacache` contained root-owned files and caused `EACCES`; it was left in place, not deleted.
- **Git work:** done from the terminal (clone, commit, tag, push) instead of GitHub Desktop. Every change is reviewed before it is committed, so the human-in-the-loop rule still holds.
- **Agent rule:** `CLAUDE.md` imports `AGENTS.md`, which tells coding agents not to commit or push in a student's fork.
