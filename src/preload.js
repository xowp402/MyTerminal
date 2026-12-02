const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("myTerminal", {
 getInitialFile:()=>ipcRenderer.invoke("app:get-initial-file"),
 openFile:()=>ipcRenderer.invoke("app:open-file"),
 runFile:p=>ipcRenderer.invoke("runner:run",p),
 stopRun:()=>ipcRenderer.invoke("runner:stop"),
 detectTools:()=>ipcRenderer.invoke("tools:detect"),
 copyText:t=>ipcRenderer.invoke("clipboard:write",t),
 onOutput:cb=>{const f=(_e,p)=>cb(p);ipcRenderer.on("runner:output",f);return()=>ipcRenderer.removeListener("runner:output",f);},
 onExit:cb=>{const f=(_e,p)=>cb(p);ipcRenderer.on("runner:exit",f);return()=>ipcRenderer.removeListener("runner:exit",f);},
 onOpenFile:cb=>{const f=(_e,p)=>cb(p);ipcRenderer.on("app:open-file",f);return()=>ipcRenderer.removeListener("app:open-file",f);}
});
