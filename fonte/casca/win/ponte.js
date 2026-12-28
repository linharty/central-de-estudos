const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('casca', { procurar: () => ipcRenderer.invoke('procurar'), trocar: () => ipcRenderer.invoke('trocar'), pronto: () => ipcRenderer.invoke('pronto'), aoTer: f => { ipcRenderer.on('nova', () => f()) } });
