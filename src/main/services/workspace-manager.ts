import fs from 'fs';
import path from 'path';
import { execSync, spawnSync } from 'child_process';

export class WorkspaceManager {
  private projects: string[] = [];

  openProject(p: { path: string }) {
    const abs = path.resolve(p.path);
    if (!fs.existsSync(abs)) throw new Error('Path not found');
    if (!this.projects.includes(abs)) this.projects.push(abs);
    return { projectPath: abs, gitRoot: this.gitRoot(abs) };
  }

  listProjects() {
    return this.projects.map(p => ({ path: p, gitRoot: this.gitRoot(p) }));
  }

  readFile(p: { path: string }) {
    const content = fs.readFileSync(p.path, 'utf-8');
    return { content };
  }

  listDirectory(p: { path: string }) {
    const entries = fs.readdirSync(p.path, { withFileTypes: true }).map(e => ({
      name: e.name, isDir: e.isDirectory(), path: path.join(p.path, e.name)
    }));
    return { entries };
  }

  openInEditor(p: { path: string }) {
    const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
    spawnSync(cmd, [p.path], { shell: true, stdio: 'ignore' });
    return { ok: true };
  }

  gitRoot(dir: string) {
    try {
      return execSync('git rev-parse --show-toplevel', { cwd: dir }).toString().trim();
    } catch { return null; }
  }

  gitStatus(p: { path: string }) {
    const out = execSync('git status --porcelain', { cwd: p.path }).toString();
    const branch = execSync('git rev-parse --abbrev-ref HEAD', { cwd: p.path }).toString().trim();
    return { branch, files: out.split('\n').filter(Boolean) };
  }

  gitCommit(p: { path: string; message: string }) {
    execSync('git add -A', { cwd: p.path });
    execSync(`git commit -m ${JSON.stringify(p.message)}`, { cwd: p.path });
    return { ok: true };
  }

  gitPush(p: { path: string; remote?: string; branch?: string }) {
    const remote = p.remote || 'origin';
    const branch = p.branch || execSync('git rev-parse --abbrev-ref HEAD', { cwd: p.path }).toString().trim();
    execSync(`git push ${remote} ${branch}`, { cwd: p.path, stdio: 'inherit' });
    return { ok: true };
  }

  gitDiff(p: { path: string; ref?: string }) {
    const ref = p.ref || 'HEAD';
    const out = execSync(`git diff ${ref}`, { cwd: p.path }).toString();
    return { diff: out };
  }

  createWorktree(p: { path: string; newPath: string; branch: string }) {
    execSync(`git worktree add ${JSON.stringify(p.newPath)} -b ${JSON.stringify(p.branch)}`, { cwd: p.path });
    return { worktreePath: p.newPath };
  }

  discoverInstructions(p: { path: string }) {
    const a = path.join(p.path, 'AGENTS.md');
    const c = path.join(p.path, 'CLAUDE.md');
    const result: Record<string, string> = {};
    if (fs.existsSync(a)) result['AGENTS.md'] = fs.readFileSync(a, 'utf-8');
    if (fs.existsSync(c)) result['CLAUDE.md'] = fs.readFileSync(c, 'utf-8');
    return result;
  }
}
