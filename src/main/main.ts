import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { registerIpcHandlers } from './ipc-registry';
import { ClaudeAgent } from './services/claude-agent';
import { SessionManager } from './services/session-manager';
import { WorkspaceManager } from './services/workspace-manager';
import { TerminalManager } from './services/terminal-manager';
import { AutomationManager } from './services/automation-manager';
import { AtlanMCP } from './services/atlan-mcp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let win: BrowserWindow | null = null;

// Services (singleton-ish)
const session = new SessionManager(path.join(app.getPath('userData'), 'state.db'));
const workspace = new WorkspaceManager();
const terminals = new TerminalManager();
const mcp = new AtlanMCP();
const agent = new ClaudeAgent({ session, workspace, mcp });
const automation = new AutomationManager({ agent, session, workspace });

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    },
    title: 'Atlan Claude Code IDE'
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL || 'http://localhost:5173';
  if (process.env.VITE_DEV === 'true') {
    win.loadURL(devUrl);
  } else {
    win.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  win.on('closed', () => { win = null; });
}

app.whenReady().then(() => {
  registerIpcHandlers(ipcMain, { agent, session, workspace, terminals, automation, mcp });
  automation.startScheduler();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
