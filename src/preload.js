const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("piketAPI", {
  load: () => ipcRenderer.invoke("data:load"),
  save: (data) => ipcRenderer.invoke("data:save", data),
  exportBackup: (data) => ipcRenderer.invoke("backup:export", data),
  importBackup: () => ipcRenderer.invoke("backup:import")
});
