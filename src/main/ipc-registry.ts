import type { IpcMain } from 'electron';
import type { ClaudeAgent } from './services/claude-agent';
import type { SessionManager } from './services/session-manager';
import type { WorkspaceManager } from './services/workspace-manager';
import type { TerminalManager } from './services/terminal-manager';
import type { AutomationManager } from './services/automation-manager';
import type { AtlanMCP } from './services/atlan-mcp';

type Ctx = {
  agent: ClaudeAgent;
  session: SessionManager;
  workspace: WorkspaceManager;
  terminals: TerminalManager;
  automation: AutomationManager;
  mcp: AtlanMCP;
};

export function registerIpcHandlers(ipc: IpcMain, ctx: Ctx) {
  // Agent
  ipc.handle('agent:start-thread', (_, p) => ctx.agent.startThread(p));
  ipc.handle('agent:send-message', (_, p) => ctx.agent.sendMessage(p));
  ipc.handle('agent:cancel-thread', (_, p) => ctx.agent.cancelThread(p));
  ipc.handle('agent:list-sessions', () => ctx.session.listSessions());
  ipc.handle('agent:resume-session', (_, id) => ctx.agent.resumeSession(id));
  ipc.handle('agent:get-session-messages', (_, id) => ctx.session.getMessages(id));

  // Workspace
  ipc.handle('workspace:open-project', (_, p) => ctx.workspace.openProject(p));
  ipc.handle('workspace:list-projects', () => ctx.workspace.listProjects());
  ipc.handle('workspace:get-git-status', (_, p) => ctx.workspace.gitStatus(p));
  ipc.handle('workspace:git-commit', (_, p) => ctx.workspace.gitCommit(p));
  ipc.handle('workspace:git-push', (_, p) => ctx.workspace.gitPush(p));
  ipc.handle('workspace:git-diff', (_, p) => ctx.workspace.gitDiff(p));
  ipc.handle('workspace:create-worktree', (_, p) => ctx.workspace.createWorktree(p));

  // Terminal
  ipc.handle('terminal:create-terminal', (_, p) => ctx.terminals.create(p));
  ipc.handle('terminal:send-terminal-input', (_, p) => ctx.terminals.input(p));
  ipc.handle('terminal:resize-terminal', (_, p) => ctx.terminals.resize(p));
  ipc.handle('terminal:close-terminal', (_, p) => ctx.terminals.close(p));

  // Automation
  ipc.handle('automation:create-automation', (_, p) => ctx.automation.create(p));
  ipc.handle('automation:list-automations', () => ctx.automation.list());
  ipc.handle('automation:run-automation', (_, p) => ctx.automation.runNow(p));
  ipc.handle('automation:archive-automation', (_, p) => ctx.automation.archive(p));
  ipc.handle('automation:get-inbox', () => ctx.automation.getInbox());

  // Settings
  ipc.handle('settings:get-settings', () => ctx.session.getSettings());
  ipc.handle('settings:update-settings', (_, p) => ctx.session.updateSettings(p));
  ipc.handle('settings:get-mcp-status', () => ctx.mcp.status());

  // File
  ipc.handle('file:read-file', async (_, p) => ctx.workspace.readFile(p));
  ipc.handle('file:list-directory', async (_, p) => ctx.workspace.listDirectory(p));
  ipc.handle('file:open-in-editor', async (_, p) => ctx.workspace.openInEditor(p));
}
