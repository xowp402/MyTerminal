const {app,BrowserWindow,ipcMain,dialog,clipboard}=require("electron");
const path=require("node:path"),{spawn}=require("node:child_process"),runner=require("./runner");
let mainWindow,initialFile=null,running=false;
function findFile(argv){return argv.find(a=>a&&!a.startsWith("--")&&path.isAbsolute(a)&&/\.(py|js|mjs|cjs|php|c|cpp|cc|cxx|java|ts|tsx|html|htm|css|json|ya?ml|md)$/i.test(a))||null;}
initialFile=findFile(process.argv.slice(app.isPackaged?1:2));
if(!app.requestSingleInstanceLock())app.quit();else{
 app.on("second-instance",(_e,argv)=>{const f=findFile(argv);if(f&&mainWindow){if(mainWindow.isMinimized())mainWindow.restore();mainWindow.focus();mainWindow.webContents.send("app:open-file",f);}});
 app.whenReady().then(createWindow);
}
function createWindow(){mainWindow=new BrowserWindow({width:1440,height:900,minWidth:1050,minHeight:680,backgroundColor:"#0e1116",title:"MyTerminal",webPreferences:{preload:path.join(__dirname,"preload.js"),contextIsolation:true,nodeIntegration:false,sandbox:true}});
 mainWindow.loadFile(path.join(__dirname,"index.html"));mainWindow.webContents.once("did-finish-load",()=>{if(initialFile)mainWindow.webContents.send("app:open-file",initialFile);});}
app.on("window-all-closed",()=>{if(process.platform!=="darwin")app.quit();});
app.on("activate",()=>{if(BrowserWindow.getAllWindows().length===0)createWindow();});
ipcMain.handle("app:get-initial-file",()=>initialFile);
ipcMain.handle("clipboard:write",(_e,v)=>{clipboard.writeText(String(v??""));return true;});
ipcMain.handle("runner:run",async(_e,file)=>{if(running)throw new Error("یک فرایند در حال اجراست؛ ابتدا آن را متوقف کن.");running=true;
 try{await runner.runFile(file,p=>mainWindow?.webContents.send("runner:output",p),p=>{running=false;mainWindow?.webContents.send("runner:exit",p);});return{started:true};}
 catch(e){running=false;throw e;}});
ipcMain.handle("runner:stop",()=>runner.stop());
function checkTool(name,cmd,args){return new Promise(resolve=>{const c=spawn(cmd,args,{windowsHide:true,shell:false});let output="",done=false;
 const finish=r=>{if(!done){done=true;resolve(r);}};c.stdout?.on("data",d=>output+=d.toString("utf8"));c.stderr?.on("data",d=>output+=d.toString("utf8"));
 c.once("error",()=>finish({name,installed:false,version:"یافت نشد"}));
 c.once("close",code=>finish({name,installed:code===0,version:output.trim().split(/\r?\n/)[0]||(code===0?"Installed":"خطا")}));});}
ipcMain.handle("tools:detect",()=>Promise.all([
 checkTool("Python Launcher","py",["-3","--version"]),checkTool("Python","python",["--version"]),checkTool("Node.js","node",["--version"]),
 checkTool("PHP","php",["--version"]),checkTool("GCC","gcc",["--version"]),checkTool("G++","g++",["--version"]),
 checkTool("Java compiler","javac",["-version"]),checkTool("Java runtime","java",["-version"])
]));
ipcMain.handle("app:open-file",async()=>{const r=await dialog.showOpenDialog(mainWindow,{properties:["openFile"],filters:[
 {name:"Source and data files",extensions:["py","js","mjs","cjs","php","c","cpp","cc","cxx","java","ts","tsx","html","htm","css","json","yaml","yml","md"]},
 {name:"All files",extensions:["*"]}]});return r.canceled?null:r.filePaths[0];});
