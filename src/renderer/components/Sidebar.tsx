import React, { useEffect, useState } from 'react';

declare global {
  interface Window { api: { invoke: (ch: string, ...a: any[]) => Promise<any> } }
}

export default function Sidebar() {
  const [projects, setProjects] = useState<any[]>([]);

  const refresh = async () => {
    const list = await window.api.invoke('workspace:list-projects');
    setProjects(list);
  };

  useEffect(() => { refresh(); }, []);

  return (
    <aside className="w-64 border-r border-neutral-800 p-3 space-y-3">
      <div className="text-sm font-medium">Projects</div>
      <div className="space-y-2">
        {projects.map((p, i) => (
          <div key={i} className="card">
            <div className="text-xs text-neutral-400">Path</div>
            <div className="text-sm break-all">{p.path}</div>
            <div className="text-xs text-neutral-500 mt-1">Git: {p.gitRoot || '—'}</div>
          </div>
        ))}
        {projects.length === 0 && <div className="text-xs text-neutral-500">No projects yet. Start a chat with a project path to add it.</div>}
      </div>
      <button className="btn w-full" onClick={refresh}>Refresh</button>
    </aside>
  );
}
