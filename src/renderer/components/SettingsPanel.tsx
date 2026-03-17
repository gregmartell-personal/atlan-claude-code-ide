import React, { useEffect, useState } from 'react';

declare global { interface Window { api: { invoke: (ch:string, ...a:any[]) => Promise<any> } } }

export default function SettingsPanel() {
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('https://app.atlan.com');
  const [agentId, setAgentId] = useState('');
  const [restricted, setRestricted] = useState('');

  const load = async () => {
    const s = await window.api.invoke('settings:get-settings');
    setSettings(s);
    setApiKey(s.ATLAN_API_KEY || '');
    setBaseUrl(s.ATLAN_BASE_URL || 'https://app.atlan.com');
    setAgentId(s.ATLAN_AGENT_ID || '');
    setRestricted(s.RESTRICTED_TOOLS || '');
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    await window.api.invoke('settings:update-settings', {
      ATLAN_API_KEY: apiKey,
      ATLAN_BASE_URL: baseUrl,
      ATLAN_AGENT_ID: agentId,
      RESTRICTED_TOOLS: restricted
    });
    await load();
  };

  const mcp = async () => {
    const st = await window.api.invoke('settings:get-mcp-status');
    alert(JSON.stringify(st, null, 2));
  };

  return (
    <div className="card mt-3 space-y-2">
      <div className="text-sm font-medium">Settings</div>
      <div className="grid grid-cols-2 gap-2">
        <input className="input" placeholder="ATLAN_API_KEY" value={apiKey} onChange={e => setApiKey(e.target.value)} />
        <input className="input" placeholder="ATLAN_BASE_URL" value={baseUrl} onChange={e => setBaseUrl(e.target.value)} />
        <input className="input" placeholder="ATLAN_AGENT_ID" value={agentId} onChange={e => setAgentId(e.target.value)} />
        <input className="input" placeholder="RESTRICTED_TOOLS (comma-separated)" value={restricted} onChange={e => setRestricted(e.target.value)} />
      </div>
      <div className="flex gap-2">
        <button className="btn" onClick={save}>Save</button>
        <button className="btn" onClick={mcp}>MCP Status</button>
      </div>
    </div>
  );
}
