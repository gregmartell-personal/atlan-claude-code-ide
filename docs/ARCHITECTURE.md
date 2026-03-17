# Architecture

## Three-Layer Model
- Renderer: React (UI only)
- Main: Electron + services (IPC, OS access, SQLite, git)
- Backend: Claude Agent SDK (streaming, tools, MCP)

## IPC Registry
- Central handler registration grouped by domain: agent, workspace, terminal, automation, settings, file.
- All renderer calls go through `window.api.invoke(channel, payload)`.

## Claude Agent Integration
- `ClaudeAgent` wraps `@anthropic-ai/claude-agent-sdk` `query()` using streaming mode.
- Allowed tools and MCP servers are provided by `AtlanMCP`.
- Sessions are persisted with `SessionManager` (SQLite).

## Session Management
- Tables: sessions, messages, automations, automation_runs, inbox_items, settings.
- Durable history and automation results, WAL mode for performance.

## Automation Engine
- RFC5545 schedules (RRule). Timer-based scheduler computes next occurrence and sets timeouts.
- Each run executes a fresh agent thread in the target workspace and writes an inbox item on completion.

## Security Model
- Context isolation, disabled nodeIntegration, sandboxed renderer.
- IPC channels are explicit; parameters validated in services.
- Tool access limited via allowedTools and optional RESTRICTED_TOOLS.
