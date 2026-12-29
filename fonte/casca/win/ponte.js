const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('casca', { procurar: () => ipcRenderer.invoke('procurar'), trocar: () => ipcRenderer.invoke('trocar'), pronto: () => ipcRenderer.invoke('pronto'), google: d => ipcRenderer.invoke('google', d), lembrete: d => ipcRenderer.invoke('lembrete', d), aoTer: f => { ipcRenderer.on('nova', () => f()) } });
