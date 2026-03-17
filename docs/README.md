# Atlan Claude Code IDE

Atlan Claude Code IDE is a cross‑platform Electron application that provides a focused workspace for AI‑assisted coding with Claude and deep Atlan MCP integration.

## Highlights
- Three‑layer architecture: Electron main (Node.js) + React renderer + Claude Agent backend
- Claude Agent SDK streaming with local workspace tools
- Git‑native workflows: status, diffs, commits, pushes, worktrees
- Automations (RRule schedules) with inbox of results
- Secure IPC bridge (no nodeIntegration in renderer)
- SQLite persistence for sessions and automations

## Quickstart
1. Install Node.js 18+
2. `pnpm i` (or `npm i` / `yarn`)
3. Dev mode:
   - Terminal A: `VITE_DEV=true vite`
   - Terminal B: `electron .`
   Or run: `npm run dev`
4. Package builds: `npm run package`

Set environment for Atlan MCP:
- `ATLAN_API_KEY`
- `ATLAN_BASE_URL` (default https://app.atlan.com)
- `ATLAN_AGENT_ID`
- Optional: `RESTRICTED_TOOLS`

## Folder Structure
- `src/main`: Electron main process and services
- `src/renderer`: React UI
- `docs`: documentation

## Security
- Context isolation, preload IPC bridge
- Minimal surface IPC registry with explicit channels
- No remote code execution beyond Claude Agent allowedTools
