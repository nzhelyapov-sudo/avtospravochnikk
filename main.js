const { app, BrowserWindow, Menu, shell, session } = require("electron");
const path = require("path");

if (!app.requestSingleInstanceLock()) app.quit();

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 800,
    minHeight: 560,
    backgroundColor: "#f6f3ee",
    title: "Автосправочник механика",
    icon: path.join(__dirname, "icons", "icon-512.png"),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });

  win.loadFile(path.join(__dirname, "index.html"));

  // Внешние ссылки открываем в обычном браузере, а не внутри приложения
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("file://")) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); }
  });
}

app.whenReady().then(() => {
  // Камера (сканер VIN) и буфер обмена разрешены только для самого приложения
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb) =>
    cb(["media", "clipboard-read", "clipboard-sanitized-write"].includes(permission)));

  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { role: "editMenu", label: "Правка" },
    { role: "viewMenu", label: "Вид" }
  ]));
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
