import React, { useState } from 'react';

declare global { interface Window { api: { invoke: (ch: string, ...a:any[]) => Promise<any> } } }

export default function DiffViewer() {
  const [path, setPath] = useState<string>('');
  const [diff, setDiff] = useState<string>('');

  const run = async () => {
    if (!path) return;
    const res = await window.api.invoke('workspace:git-diff', { path });
    setDiff(res.diff);
  };

  return (
    <div className="p-3 space-y-2">
      <div className="text-sm font-medium">Diff Viewer</div>
      <div className="flex gap-2">
        <input className="input flex-1" placeholder="Repo path" value={path} onChange={e => setPath(e.target.value)} />
        <button className="btn" onClick={run}>Load</button>
      </div>
      <pre className="bg-neutral-900 border border-neutral-800 rounded p-3 text-xs overflow-auto max-h-72 whitespace-pre-wrap">{diff || '—'}</pre>
    </div>
  );
}
