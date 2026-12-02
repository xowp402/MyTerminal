const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("node:path");
const { spawn } = require("node:child_process");
const runner = require("./runner");

let mainWindow;
let initialFile = process.argv.slice(1).find(arg => arg && /\.[a-z0-9]+$/i.test(arg) && !arg.startsWith("--")) || null;
let running = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1050,
    minHeight: 680,
    backgroundColor: "#0e1116",
    title: "MyTerminal",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, "index.html"));
  mainWindow.webContents.once("did-finish-load", () => {
    if (initialFile) mainWindow.webContents.send("app:open-file", initialFile);
  });
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });

ipcMain.handle("app:get-initial-file", () => initialFile);

ipcMain.handle("runner:run", async (_event, filePath) => {
  if (running) throw new Error("یک فرایند در حال اجراست؛ ابتدا آن را متوقف کن.");
  running = true;
  try {
    await runner.runFile(filePath,
      payload => mainWindow?.webContents.send("runner:output", payload),
      payload => {
        running = false;
        mainWindow?.webContents.send("runner:exit", payload);
      }
    );
    return { started: true };
  } catch (error) {
    running = false;
    throw error;
  }
});

ipcMain.handle("runner:stop", () => runner.stop());

ipcMain.handle("tools:detect", async () => {
  const checks = [
    ["Python", "py", ["-3", "--version"]],
    ["Node.js", "node", ["--version"]],
    ["PHP", "php", ["--version"]],
    ["GCC", "gcc", ["--version"]],
    ["G++", "g++", ["--version"]],
    ["Java compiler", "javac", ["-version"]],
    ["Java runtime", "java", ["-version"]]
  ];
  return Promise.all(checks.map(([name, command, args]) => new Promise(resolve => {
    const child = spawn(command, args, { windowsHide: true, shell: false });
    let output = "";
    child.stdout?.on("data", d => output += d.toString());
    child.stderr?.on("data", d => output += d.toString());
    child.once("error", () => resolve({ name, installed: false, version: "یافت نشد" }));
    child.once("close", code => resolve({ name, installed: code === 0, version: output.trim().split(/\r?\n/)[0] || (code === 0 ? "Installed" : "خطا") }));
  })));
});


ipcMain.handle("app:open-file", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ["openFile"],
    filters: [
      { name: "Source and data files", extensions: ["py","js","mjs","cjs","php","c","cpp","cc","cxx","java","ts","tsx","html","htm","css","json","yaml","yml","md"] },
      { name: "All files", extensions: ["*"] }
    ]
  });
  return result.canceled ? null : result.filePaths[0];
});
