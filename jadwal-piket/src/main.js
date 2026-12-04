const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const fs = require("fs");

function dataPath() {
  return path.join(app.getPath("userData"), "jadwal-piket-data.json");
}

function readData() {
  const file = dataPath();
  if (!fs.existsSync(file)) {
    return { roster: [], assignments: {}, blankDates: [], peoplePerDay: 2 };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return {
      roster: Array.isArray(parsed.roster) ? parsed.roster : [],
      assignments: parsed.assignments && typeof parsed.assignments === "object" ? parsed.assignments : {},
      blankDates: Array.isArray(parsed.blankDates) ? parsed.blankDates : [],
      peoplePerDay: Number(parsed.peoplePerDay) > 0 ? Number(parsed.peoplePerDay) : 2
    };
  } catch {
    return { roster: [], assignments: {}, blankDates: [], peoplePerDay: 2 };
  }
}

function writeData(data) {
  fs.writeFileSync(dataPath(), JSON.stringify(data, null, 2), "utf8");
  return true;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1180,
    height: 790,
    minWidth: 900,
    minHeight: 650,
    backgroundColor: "#f4f6fa",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.loadFile(path.join(__dirname, "index.html"));
}

app.whenReady().then(() => {
  ipcMain.handle("data:load", () => readData());
  ipcMain.handle("data:save", (_event, data) => writeData(data));
  ipcMain.handle("backup:export", async (_event, data) => {
    const result = await dialog.showSaveDialog({
      title: "Simpan cadangan jadwal",
      defaultPath: "backup-jadwal-piket.json",
      filters: [{ name: "JSON", extensions: ["json"] }]
    });
    if (result.canceled || !result.filePath) return false;
    fs.writeFileSync(result.filePath, JSON.stringify(data, null, 2), "utf8");
    return true;
  });
  ipcMain.handle("backup:import", async () => {
    const result = await dialog.showOpenDialog({
      title: "Pilih file cadangan",
      properties: ["openFile"],
      filters: [{ name: "JSON", extensions: ["json"] }]
    });
    if (result.canceled || !result.filePaths[0]) return null;
    try {
      const imported = JSON.parse(fs.readFileSync(result.filePaths[0], "utf8"));
      if (!Array.isArray(imported.roster) || !imported.assignments || !Array.isArray(imported.blankDates)) {
        throw new Error("Format file tidak sesuai.");
      }
      writeData(imported);
      return imported;
    } catch (error) {
      throw new Error("File cadangan tidak valid: " + error.message);
    }
  });
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
