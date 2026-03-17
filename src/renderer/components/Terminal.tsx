import React from 'react';

export default function Terminal() {
  return (
    <div className="p-3">
      <div className="text-sm font-medium mb-2">Terminal</div>
      <div className="text-xs text-neutral-500">A terminal is available via IPC but not rendered here to minimize bundle size. Integrate xterm.js as needed.</div>
    </div>
  );
}
