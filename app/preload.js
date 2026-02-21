const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  generatePreview: (targetFolder, username) => 
    ipcRenderer.invoke('generate-preview', targetFolder, username),
  executeRename: (targetFolder, plan, options) => 
    ipcRenderer.invoke('execute-rename', targetFolder, plan, options),
  openFolder: (folderPath) => 
    ipcRenderer.invoke('open-folder', folderPath)
});
