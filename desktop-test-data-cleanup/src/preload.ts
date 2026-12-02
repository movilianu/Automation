import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('atelier', {
  list: (layout: string) => ipcRenderer.invoke('list', layout),
  create: (layout: string, label: string) => ipcRenderer.invoke('create', layout, label),
  remove: (layout: string, id: string) => ipcRenderer.invoke('delete', layout, id),
  preview: (layout: string, id: string) => ipcRenderer.invoke('preview', layout, id),
  clear: (layout: string, id: string, category: string, revision: number) =>
    ipcRenderer.invoke('clear', layout, id, category, revision)
});
