"use strict";
const electron = require("electron");
const path = require("path");
function getMainWindow() {
  return electron.BrowserWindow.getAllWindows()[0] ?? null;
}
function registerIpcHandlers() {
  electron.ipcMain.handle("window:minimize", () => getMainWindow()?.minimize());
  electron.ipcMain.handle("window:maximize", () => {
    const win = getMainWindow();
    if (!win) return;
    win.isMaximized() ? win.unmaximize() : win.maximize();
  });
  electron.ipcMain.handle("window:close", () => getMainWindow()?.close());
  electron.ipcMain.handle("app:get-version", () => electron.app.getVersion());
}
let serverProcess = null;
function startServerProcess() {
  if (!electron.app.isPackaged) return;
  const serverPath = path.join(process.resourcesPath, "server", "index.js");
  try {
    const { utilityProcess } = require("electron");
    serverProcess = utilityProcess.fork(serverPath, [], {
      env: { ...process.env, PORT: "3001", NODE_ENV: "production" }
    });
    serverProcess.on("exit", (code) => {
      console.error(`[ServerProcess] Exited with code ${code}`);
      serverProcess = null;
    });
    console.log("[ServerProcess] Started");
  } catch (err) {
    console.error("[ServerProcess] Failed to start:", err);
  }
}
function stopServerProcess() {
  if (serverProcess) {
    serverProcess.kill();
    serverProcess = null;
    console.log("[ServerProcess] Stopped");
  }
}
const isDev = process.env["NODE_ENV"] === "development" || !electron.app.isPackaged;
function createWindow() {
  const win = new electron.BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 700,
    backgroundColor: "#000000",
    titleBarStyle: "hidden",
    titleBarOverlay: {
      color: "#000000",
      symbolColor: "#ffffff",
      height: 32
    },
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    electron.shell.openExternal(url);
    return { action: "deny" };
  });
  win.once("ready-to-show", () => win.show());
  if (process.env["ELECTRON_RENDERER_URL"]) {
    win.loadURL(process.env["ELECTRON_RENDERER_URL"]);
    if (isDev) win.webContents.openDevTools({ mode: "detach" });
  } else {
    win.loadFile(path.join(__dirname, "../renderer/index.html"));
  }
  return win;
}
const gotLock = electron.app.requestSingleInstanceLock();
if (!gotLock) {
  electron.app.quit();
} else {
  electron.app.on("second-instance", () => {
    const [win] = electron.BrowserWindow.getAllWindows();
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });
  electron.app.whenReady().then(() => {
    registerIpcHandlers();
    startServerProcess();
    createWindow();
    electron.app.on("activate", () => {
      if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });
  electron.app.on("window-all-closed", () => {
    if (process.platform !== "darwin") electron.app.quit();
  });
  electron.app.on("before-quit", () => {
    stopServerProcess();
  });
}
