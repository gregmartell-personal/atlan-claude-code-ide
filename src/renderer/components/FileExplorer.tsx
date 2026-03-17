import React, { useState } from 'react';

declare global { interface Window { api: { invoke: (ch: string, ...a:any[]) => Promise<any> } } }

export default function FileExplorer() {
  const [root, setRoot] = useState<string>('');
  const [entries, setEntries] = useState<any[]>([]);

  const load = async () => {
    if (!root) return;
    const res = await window.api.invoke('file:list-directory', { path: root });
    setEntries(res.entries || []);
  };

  return (
    <div className="p-3 space-y-2">
      <div className="text-sm font-medium">File Explorer</div>
      <div className="flex gap-2">
        <input className="input flex-1" placeholder="Directory path" value={root} onChange={e => setRoot(e.target.value)} />
        <button className="btn" onClick={load}>Open</button>
      </div>
      <ul className="space-y-1">
        {entries.map((e, i) => (
          <li key={i} className="text-xs flex items-center gap-2">
            <span className="inline-block w-4 text-center">{e.isDir ? '📁' : '📄'}</span>
            <span className="break-all">{e.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
