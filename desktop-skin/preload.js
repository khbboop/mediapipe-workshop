const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('skin', {
  open: target => ipcRenderer.invoke('open', target),
  pick: kind => ipcRenderer.invoke('pick', kind),
  fileIcon: p => ipcRenderer.invoke('file-icon', p),
  listDesktop: () => ipcRenderer.invoke('list-desktop'),
  addToDesktop: paths => ipcRenderer.invoke('add-to-desktop', paths),
  pathForFile: file => webUtils.getPathForFile(file),
  on: (channel, fn) => {
    if (!['command', 'desktop-changed'].includes(channel)) return;
    ipcRenderer.on(channel, (_e, arg) => fn(arg));
  },
});
