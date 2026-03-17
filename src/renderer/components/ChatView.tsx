import React, { useEffect, useRef, useState } from 'react';

declare global {
  interface Window { api: { invoke: (ch: string, ...a: any[]) => Promise<any>; on: (ch: string, fn: any) => any } }
}

type Msg = { role: 'user'|'assistant'; content: string; ts: number };

export default function ChatView() {
  const [projectPath, setProjectPath] = useState<string>(process.cwd());
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [messages]);

  const start = async () => {
    const { sessionId } = await window.api.invoke('agent:start-thread', { projectPath });
    setSessionId(sessionId);
    const ms = await window.api.invoke('agent:get-session-messages', sessionId);
    setMessages(ms);
  };

  const send = async () => {
    if (!sessionId || !input.trim()) return;
    setMessages(m => [...m, { role: 'user', content: input, ts: Date.now() }]);
    const content = input;
    setInput('');
    await window.api.invoke('agent:send-message', { sessionId, content });
    const ms = await window.api.invoke('agent:get-session-messages', sessionId);
    setMessages(ms);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b border-neutral-800 flex items-center gap-2">
        <input className="input w-full" placeholder="Project path" value={projectPath} onChange={e => setProjectPath(e.target.value)} />
        <button className="btn" onClick={start}>Start</button>
      </div>
      <div ref={ref} className="flex-1 overflow-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'text-neutral-200' : 'text-neutral-300'}>
            <div className="text-xs text-neutral-500 mb-1">{m.role}</div>
            <div className="whitespace-pre-wrap">{m.content}</div>
          </div>
        ))}
      </div>
      <div className="p-3 border-t border-neutral-800 flex gap-2">
        <input className="input flex-1" value={input} onChange={e => setInput(e.target.value)} placeholder="Ask the agent..." onKeyDown={e => e.key==='Enter' && send()} />
        <button className="btn" onClick={send}>Send</button>
      </div>
    </div>
  );
}
