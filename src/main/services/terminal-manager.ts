import { IPty, spawn } from 'node-pty';

type Term = { id: string; pty: IPty };
export class TerminalManager {
  private terms = new Map<string, Term>();

  create(p: { id: string; cwd: string; cols?: number; rows?: number }) {
    const shell = process.env.SHELL || (process.platform === 'win32' ? 'powershell.exe' : 'bash');
    const pty = spawn(shell, [], { name: 'xterm-color', cwd: p.cwd, cols: p.cols || 80, rows: p.rows || 24 });
    this.terms.set(p.id, { id: p.id, pty });
    pty.onData(data => {
      // In a real app, would forward over IPC events channel; keep simple
    });
    return { ok: true };
  }

  input(p: { id: string; data: string }) {
    const t = this.terms.get(p.id); if (!t) throw new Error('Terminal not found');
    t.pty.write(p.data);
    return { ok: true };
  }

  resize(p: { id: string; cols: number; rows: number }) {
    const t = this.terms.get(p.id); if (!t) throw new Error('Terminal not found');
    t.pty.resize(p.cols, p.rows);
    return { ok: true };
  }

  close(p: { id: string }) {
    const t = this.terms.get(p.id); if (!t) return { ok: true };
    t.pty.kill();
    this.terms.delete(p.id);
    return { ok: true };
  }
}
