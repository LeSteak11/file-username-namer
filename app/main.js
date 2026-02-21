const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const { generateRenamePlan, executeRename } = require('../core/renamer');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    title: 'Batch File Renamer',
    backgroundColor: '#1e1e1e'
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
  
  // Open DevTools in dev mode
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers

// Select folder dialog
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    defaultPath: 'C:\\Users\\jakeb\\Downloads\\imported'
  });
  
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

// Generate rename preview
ipcMain.handle('generate-preview', async (event, targetFolder, username) => {
  try {
    const plan = await generateRenamePlan(targetFolder, username);
    return { success: true, data: plan };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Execute rename operation
ipcMain.handle('execute-rename', async (event, targetFolder, plan, options) => {
  try {
    const results = await executeRename(targetFolder, plan, options);
    return { success: true, data: results };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Open folder in Explorer
ipcMain.handle('open-folder', async (event, folderPath) => {
  try {
    await shell.openPath(folderPath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
