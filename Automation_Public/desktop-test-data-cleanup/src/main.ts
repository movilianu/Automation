import { app, BrowserWindow, ipcMain } from 'electron';
import axios from 'axios';
import { once } from 'node:events';
import { join } from 'node:path';

const { createDemoApi } = require('../api.cjs');

app.whenReady().then(async () => {
  const service = createDemoApi().listen(0, '127.0.0.1');
  await once(service, 'listening');
  app.on('will-quit', () => service.close());
  const client = axios.create({
    baseURL: 'http://127.0.0.1:' + service.address().port,
    timeout: 5000,
    proxy: false
  });
  const layouts = ['citrine', 'indigo'];
  const layoutPath = (layout: string) => {
    if (!layouts.includes(layout)) throw new Error('Unknown workspace');
    return '/atelier/workspaces/' + layout + '/profiles';
  };
  const profilePath = (layout: string, id: string) => {
    if (!/^[a-z0-9-]+$/.test(id)) throw new Error('Invalid profile');
    return layoutPath(layout) + '/' + id;
  };

  async function result(request: Promise<{ data: unknown }>) {
    try {
      return (await request).data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(error.response?.data?.error ?? 'The demo service is unavailable');
      }
      throw error;
    }
  }

  ipcMain.handle('list', (_, layout) => result(client.get(layoutPath(layout))));
  ipcMain.handle('create', (_, layout, label) => result(client.post(layoutPath(layout), { label })));
  ipcMain.handle('delete', (_, layout, id) => result(client.delete(profilePath(layout, id))));
  ipcMain.handle('preview', (_, layout, id) => result(client.get(profilePath(layout, id))));
  ipcMain.handle('clear', (_, layout, id, category, revision) =>
    result(client.post(profilePath(layout, id) + '/sweep', { category, revision })));

  const window = new BrowserWindow({
    width: 980, height: 720, minWidth: 650, minHeight: 540,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true, sandbox: true, nodeIntegration: false
    }
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', event => event.preventDefault());
  await window.loadFile(join(__dirname, '../index.html'));
}).catch(error => {
  console.error(error);
  app.exit(1);
});

app.on('window-all-closed', () => app.quit());
