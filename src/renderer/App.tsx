import React from 'react';
import ChatView from './components/ChatView';
import Sidebar from './components/Sidebar';
import DiffViewer from './components/DiffViewer';
import FileExplorer from './components/FileExplorer';
import Terminal from './components/Terminal';
import AutomationPanel from './components/AutomationPanel';
import SettingsPanel from './components/SettingsPanel';

export default function App() {
  return (
    <div className="flex h-screen w-screen">
      <Sidebar />
      <main className="flex-1 grid grid-rows-[auto_1fr_auto]">
        <header className="px-4 py-2 border-b border-neutral-800 flex items-center gap-3">
          <div className="text-sm text-neutral-400">Atlan Claude Code IDE</div>
        </header>
        <section className="grid grid-cols-3 gap-0 overflow-hidden">
          <div className="border-r border-neutral-800 overflow-auto"><FileExplorer /></div>
          <div className="overflow-auto"><ChatView /></div>
          <div className="border-l border-neutral-800 overflow-auto">
            <DiffViewer />
            <Terminal />
          </div>
        </section>
        <footer className="px-4 py-2 border-t border-neutral-800 text-xs text-neutral-500">
          <AutomationPanel />
          <SettingsPanel />
        </footer>
      </main>
    </div>
  );
}
