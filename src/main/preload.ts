import { contextBridge, ipcRenderer } from 'electron';

const safeInvoke = (channel: string, ...args: any[]) => ipcRenderer.invoke(channel, ...args);
const safeOn = (channel: string, listener: (event: any, ...args: any[]) => void) => {
  ipcRenderer.on(channel, (event, ...rest) => listener(event, ...rest));
  return () => ipcRenderer.removeAllListeners(channel);
};

contextBridge.exposeInMainWorld('api', {
  invoke: safeInvoke,
  on: safeOn
});
