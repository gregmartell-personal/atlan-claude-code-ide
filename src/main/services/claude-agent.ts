import { EventEmitter } from 'events';
import path from 'path';
import { randomUUID } from 'crypto';
import { query } from '@anthropic-ai/claude-agent-sdk';
import type { SessionManager } from './session-manager';
import type { WorkspaceManager } from './workspace-manager';
import type { AtlanMCP } from './atlan-mcp';

type StartParams = { projectPath: string; system?: string; model?: string };
type MessageParams = { sessionId: string; content: string; attachments?: {path:string}[] };
type CancelParams = { sessionId: string };

export class ClaudeAgent extends EventEmitter {
  private sessions = new Map<string, { projectPath: string; model: string }>();
  constructor(private deps: { session: SessionManager; workspace: WorkspaceManager; mcp: AtlanMCP }) {
    super();
  }

  async startThread(p: StartParams) {
    const id = randomUUID();
    const model = p.model || 'claude-3-5-sonnet-20241022';
    this.sessions.set(id, { projectPath: p.projectPath, model });
    await this.deps.session.createSession({ id, projectPath: p.projectPath, model, createdAt: Date.now() });
    return { sessionId: id };
  }

  async resumeSession(id: string) {
    const s = await this.deps.session.getSession(id);
    if (!s) throw new Error('Session not found');
    this.sessions.set(id, { projectPath: s.projectPath, model: s.model });
    return { sessionId: id };
  }

  async sendMessage(p: MessageParams) {
    const s = this.sessions.get(p.sessionId);
    if (!s) throw new Error('Session not active');
    const cwd = s.projectPath;
    const tools = this.deps.mcp.toolsConfig();

    await this.deps.session.addMessage(p.sessionId, { role: 'user', content: p.content, ts: Date.now() });

    const stream = await query({
      model: s.model,
      system: 'You are a helpful coding agent working with a local git workspace. Be precise and concise.',
      messages: [{ role: 'user', content: p.content }],
      stream: true,
      workingDirectory: cwd,
      allowedTools: tools.allowedTools,
      mcpServers: tools.mcpServers,
      permissionMode: 'auto'
    });

    const chunks: string[] = [];
    for await (const ev of stream) {
      if (ev.type === 'text-delta') {
        chunks.push(ev.delta);
        this.emit('stream', { sessionId: p.sessionId, delta: ev.delta });
      }
    }
    const assistantText = chunks.join('');
    await this.deps.session.addMessage(p.sessionId, { role: 'assistant', content: assistantText, ts: Date.now() });
    return { ok: true };
  }

  async cancelThread(_: CancelParams) {
    // SDK query streams expose abort signals in real use; here we keep a simple interface.
    return { ok: true };
  }
}
