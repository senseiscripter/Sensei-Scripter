const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('creatorDesk', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (settings) => ipcRenderer.invoke('settings:save', settings),
  importWebsite: (url) => ipcRenderer.invoke('site:import', url),
  contextStatus: () => ipcRenderer.invoke('context:status'),
  appInfo: () => ipcRenderer.invoke('app:info'),
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url),
  listHistory: () => ipcRenderer.invoke('history:list'),
  getHistory: (id) => ipcRenderer.invoke('history:get', id),
  saveHistory: (data) => ipcRenderer.invoke('history:save', data),
  deleteHistory: (id) => ipcRenderer.invoke('history:delete', id),
  exportHistory: (id) => ipcRenderer.invoke('history:export', { id }),
  sendChat: (payload) => ipcRenderer.send('chat:send', payload),
  abortChat: (requestId) => ipcRenderer.send('chat:abort', requestId),
  onChatChunk: (callback) => ipcRenderer.on('chat:chunk', (_event, data) => callback(data)),
  onChatDone: (callback) => ipcRenderer.on('chat:done', (_event, data) => callback(data)),
  onChatError: (callback) => ipcRenderer.on('chat:error', (_event, data) => callback(data))
});
