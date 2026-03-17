import { RRule } from 'rrule';
import { randomUUID } from 'crypto';
import type { ClaudeAgent } from './claude-agent';
import type { SessionManager } from './session-manager';
import type { WorkspaceManager } from './workspace-manager';

type CreateParams = { projectPath: string; prompt: string; schedule: string };

export class AutomationManager {
  private timers = new Map<string, NodeJS.Timeout>();

  constructor(private deps: { agent: ClaudeAgent; session: SessionManager; workspace: WorkspaceManager }) {}

  async create(p: CreateParams) {
    const id = randomUUID();
    await this.deps.session.createAutomation({ id, projectPath: p.projectPath, prompt: p.prompt, schedule: p.schedule });
    this.scheduleOne({ id, schedule: p.schedule, projectPath: p.projectPath, prompt: p.prompt });
    return { id };
  }

  async list() { return this.deps.session.listAutomations(); }

  async archive(p: { id: string }) {
    await this.deps.session.archiveAutomation(p.id);
    const t = this.timers.get(p.id); if (t) { clearTimeout(t); this.timers.delete(p.id); }
    return { ok: true };
  }

  async runNow(p: { id: string }) {
    const list = await this.deps.session.listAutomations();
    const a = list.find((x: any) => x.id === p.id); if (!a) throw new Error('Not found');
    await this.execute(a);
    return { ok: true };
  }

  getInbox() { return this.deps.session.listInbox(); }

  startScheduler() {
    this.deps.session.listAutomations().then(list => {
      for (const a of list) this.scheduleOne(a);
    });
  }

  private scheduleOne(a: any) {
    try {
      const rule = RRule.fromString(a.schedule);
      const next = rule.after(new Date(), true);
      if (!next) return;
      const delay = Math.max(0, next.getTime() - Date.now());
      const t = setTimeout(async () => {
        await this.execute(a);
        this.scheduleOne(a);
      }, delay);
      this.timers.set(a.id, t);
    } catch (e) {
      // invalid schedule; ignore
    }
  }

  private async execute(a: any) {
    const runId = randomUUID();
    await this.deps.session.addRun({ id: runId, automationId: a.id, startedAt: Date.now(), status: 'running' });
    const { sessionId } = await this.deps.agent.startThread({ projectPath: a.projectPath });
    await this.deps.agent.sendMessage({ sessionId, content: a.prompt });
    await this.deps.session.finishRun(runId, { finishedAt: Date.now(), status: 'success', output: 'Completed' });
    await this.deps.session.addInboxItem({ id: randomUUID(), title: 'Automation completed', body: `Automation ${a.id} finished.`, createdAt: Date.now() });
  }
}
