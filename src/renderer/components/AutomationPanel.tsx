import React, { useEffect, useState } from 'react';
import { nanoid } from 'nanoid';

declare global { interface Window { api: { invoke: (ch:string, ...a:any[]) => Promise<any> } } }

export default function AutomationPanel() {
  const [projectPath, setProjectPath] = useState('');
  const [prompt, setPrompt] = useState('Run tests and open a PR with fixes if any tests fail.');
  const [schedule, setSchedule] = useState('FREQ=DAILY;BYHOUR=9;BYMINUTE=0;BYSECOND=0');
  const [list, setList] = useState<any[]>([]);
  const [inbox, setInbox] = useState<any[]>([]);

  const load = async () => {
    setList(await window.api.invoke('automation:list-automations'));
    setInbox(await window.api.invoke('automation:get-inbox'));
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!projectPath) return;
    await window.api.invoke('automation:create-automation', { id: nanoid(), projectPath, prompt, schedule });
    await load();
  };

  const runNow = async (id: string) => {
    await window.api.invoke('automation:run-automation', { id });
    await load();
  };

  const archive = async (id: string) => {
    await window.api.invoke('automation:archive-automation', { id });
    await load();
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="card space-y-2">
        <div className="text-sm font-medium">Automations</div>
        <input className="input w-full" placeholder="Project path" value={projectPath} onChange={e => setProjectPath(e.target.value)} />
        <input className="input w-full" placeholder="Prompt" value={prompt} onChange={e => setPrompt(e.target.value)} />
        <input className="input w-full" placeholder="RRule schedule" value={schedule} onChange={e => setSchedule(e.target.value)} />
        <button className="btn" onClick={create}>Create</button>
        <div className="space-y-2">
          {list.map((a: any) => (
            <div key={a.id} className="border border-neutral-700 rounded p-2 text-xs">
              <div className="font-medium">{a.id}</div>
              <div>Project: {a.projectPath}</div>
              <div>Schedule: {a.schedule}</div>
              <div className="flex gap-2 mt-2">
                <button className="btn" onClick={() => runNow(a.id)}>Run now</button>
                <button className="btn" onClick={() => archive(a.id)}>Archive</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card space-y-2">
        <div className="text-sm font-medium">Inbox</div>
        <div className="space-y-2 max-h-64 overflow-auto">
          {inbox.map((i: any) => (
            <div key={i.id} className="border border-neutral-700 rounded p-2 text-xs">
              <div className="font-medium">{i.title}</div>
              <div className="text-neutral-300">{i.body}</div>
            </div>
          ))}
          {inbox.length === 0 && <div className="text-xs text-neutral-500">No inbox items yet.</div>}
        </div>
      </div>
    </div>
  );
}
