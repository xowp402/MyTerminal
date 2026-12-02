const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("myTerminal", {
  getInitialFile: () => ipcRenderer.invoke("app:get-initial-file"),\n  openFile: () => ipcRenderer.invoke("app:open-file"),
  runFile: (filePath) => ipcRenderer.invoke("runner:run", filePath),
  stopRun: () => ipcRenderer.invoke("runner:stop"),
  detectTools: () => ipcRenderer.invoke("tools:detect"),
  onOutput: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("runner:output", listener);
    return () => ipcRenderer.removeListener("runner:output", listener);
  },
  onExit: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("runner:exit", listener);
    return () => ipcRenderer.removeListener("runner:exit", listener);
  },
  onOpenFile: (callback) => {
    const listener = (_event, filePath) => callback(filePath);
    ipcRenderer.on("app:open-file", listener);
    return () => ipcRenderer.removeListener("app:open-file", listener);
  }
});
