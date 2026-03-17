import Database from 'better-sqlite3';
import fs from 'fs';

type SessionRow = { id: string; projectPath: string; model: string; createdAt: number };
type Msg = { role: 'user'|'assistant'; content: string; ts: number };

export class SessionManager {
  private db: Database.Database;
  constructor(private dbPath: string) {
    fs.mkdirSync(require('path').dirname(dbPath), { recursive: true });
    this.db = new Database(dbPath);
    this.migrate();
  }

  private migrate() {
    this.db.exec(`
      PRAGMA journal_mode=WAL;
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        projectPath TEXT NOT NULL,
        model TEXT NOT NULL,
        createdAt INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sessionId TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        ts INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS automations (
        id TEXT PRIMARY KEY,
        projectPath TEXT NOT NULL,
        prompt TEXT NOT NULL,
        schedule TEXT NOT NULL,
        active INTEGER NOT NULL DEFAULT 1,
        createdAt INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS automation_runs (
        id TEXT PRIMARY KEY,
        automationId TEXT NOT NULL,
        startedAt INTEGER NOT NULL,
        finishedAt INTEGER,
        status TEXT NOT NULL,
        output TEXT
      );
      CREATE TABLE IF NOT EXISTS inbox_items (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        createdAt INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
  }

  async createSession(s: SessionRow) {
    const st = this.db.prepare('INSERT INTO sessions (id, projectPath, model, createdAt) VALUES (@id,@projectPath,@model,@createdAt)');
    st.run(s);
  }

  async listSessions(): Promise<SessionRow[]> {
    return this.db.prepare('SELECT * FROM sessions ORDER BY createdAt DESC').all() as SessionRow[];
  }

  async getSession(id: string): Promise<SessionRow | undefined> {
    return this.db.prepare('SELECT * FROM sessions WHERE id = ?').get(id) as SessionRow | undefined;
  }

  async addMessage(sessionId: string, m: Msg) {
    this.db.prepare('INSERT INTO messages (sessionId, role, content, ts) VALUES (@sessionId,@role,@content,@ts)').run({ sessionId, ...m });
  }

  async getMessages(sessionId: string): Promise<Msg[]> {
    return this.db.prepare('SELECT role, content, ts FROM messages WHERE sessionId = ? ORDER BY id ASC').all(sessionId) as Msg[];
  }

  // Automations
  async createAutomation(a: { id: string; projectPath: string; prompt: string; schedule: string }) {
    this.db.prepare('INSERT INTO automations (id, projectPath, prompt, schedule, active, createdAt) VALUES (@id,@projectPath,@prompt,@schedule,1,@createdAt)')
      .run({ ...a, createdAt: Date.now() });
  }
  async listAutomations() {
    return this.db.prepare('SELECT * FROM automations WHERE active = 1 ORDER BY createdAt DESC').all();
  }
  async archiveAutomation(id: string) {
    this.db.prepare('UPDATE automations SET active = 0 WHERE id = ?').run(id);
  }
  async addRun(r: { id: string; automationId: string; startedAt: number; status: string }) {
    this.db.prepare('INSERT INTO automation_runs (id, automationId, startedAt, status) VALUES (@id,@automationId,@startedAt,@status)').run(r);
  }
  async finishRun(id: string, data: { finishedAt: number; status: string; output: string }) {
    this.db.prepare('UPDATE automation_runs SET finishedAt=@finishedAt, status=@status, output=@output WHERE id=@id').run({ id, ...data });
  }
  async addInboxItem(i: { id: string; title: string; body: string; createdAt: number }) {
    this.db.prepare('INSERT INTO inbox_items (id, title, body, createdAt) VALUES (@id,@title,@body,@createdAt)').run(i);
  }
  async listInbox() {
    return this.db.prepare('SELECT * FROM inbox_items ORDER BY createdAt DESC').all();
  }

  // Settings
  async getSettings() {
    const rows = this.db.prepare('SELECT key, value FROM settings').all() as { key: string; value: string }[];
    const obj: Record<string, any> = {};
    for (const r of rows) obj[r.key] = JSON.parse(r.value);
    return obj;
  }
  async updateSettings(p: Record<string, any>) {
    const st = this.db.prepare('INSERT INTO settings (key,value) VALUES (@key,@value) ON CONFLICT(key) DO UPDATE SET value=excluded.value');
    const tx = this.db.transaction((data: Record<string, any>) => {
      for (const [k, v] of Object.entries(data)) st.run({ key: k, value: JSON.stringify(v) });
    });
    tx(p);
    return this.getSettings();
  }
}
