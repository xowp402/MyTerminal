const {spawn}=require("node:child_process"),fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {StringDecoder}=require("node:string_decoder");
let activeChild=null,stopRequested=false;
function spawnTracked(command,args,cwd,emit){return new Promise((resolve,reject)=>{
 let settled=false;const out=new StringDecoder("utf8"),err=new StringDecoder("utf8");
 const child=spawn(command,args,{cwd,windowsHide:true,shell:false,env:{...process.env,PYTHONIOENCODING:"utf-8",PYTHONUTF8:"1",FORCE_COLOR:"0"}});
 activeChild=child;
 const finish=(error,result)=>{if(settled)return;settled=true;if(activeChild===child)activeChild=null;if(error)reject(error);else resolve(result);};
 child.stdout?.on("data",b=>emit({stream:"stdout",text:out.write(b)}));
 child.stderr?.on("data",b=>emit({stream:"stderr",text:err.write(b)}));
 child.once("error",e=>finish(new Error("اجرای ابزار ناموفق بود: "+e.message)));
 child.once("close",(code,signal)=>{const a=out.end(),b=err.end();if(a)emit({stream:"stdout",text:a});if(b)emit({stream:"stderr",text:b});finish(null,{code:code===null?(stopRequested?130:1):code,signal});});
});}
async function runFile(filePath,emit,onExit){
 if(!filePath||!fs.existsSync(filePath)||!fs.statSync(filePath).isFile())throw new Error("فایل انتخاب‌شده وجود ندارد یا قابل دسترسی نیست.");
 const full=path.resolve(filePath),ext=path.extname(full).toLowerCase(),cwd=path.dirname(full);
 let command,args,temp=null;stopRequested=false;emit({stream:"system",text:"شروع اجرا: "+path.basename(full)+"\n"});
 try{
  if(ext===".py"){command="py";args=["-3",full];}
  else if([".js",".mjs",".cjs"].includes(ext)){command="node";args=[full];}
  else if(ext===".php"){command="php";args=[full];}
  else if(ext===".c"||[".cpp",".cc",".cxx"].includes(ext)){
   temp=fs.mkdtempSync(path.join(os.tmpdir(),"myterminal-"));const output=path.join(temp,"program.exe"),compiler=ext===".c"?"gcc":"g++";
   emit({stream:"system",text:"کامپایل با "+compiler+"...\n"});
   const built=await spawnTracked(compiler,[full,"-o",output,"-O0","-g"],cwd,emit);
   if(built.code!==0){onExit({...built,phase:"compile"});return;}command=output;args=[];
  }else if(ext===".java"){
   temp=fs.mkdtempSync(path.join(os.tmpdir(),"myterminal-java-"));const source=fs.readFileSync(full,"utf8");
   if(/^\s*package\s+[\w.]+\s*;/m.test(source))throw new Error("در این نسخه فایل‌های Java دارای package پشتیبانی نمی‌شوند.");
   const match=source.match(/\b(?:public\s+)?class\s+([A-Za-z_$][\w$]*)/);if(!match)throw new Error("نام کلاس Java پیدا نشد.");
   emit({stream:"system",text:"کامپایل Java...\n"});
   const built=await spawnTracked("javac",["-encoding","UTF-8","-d",temp,full],cwd,emit);
   if(built.code!==0){onExit({...built,phase:"compile"});return;}command="java";args=["-Dfile.encoding=UTF-8","-cp",temp,match[1]];
  }else throw new Error("برای این پسوند Runner اجرایی فعال نیست: "+ext);
  const result=await spawnTracked(command,args,cwd,emit);onExit({...result,phase:"run",stopped:stopRequested});
 }finally{if(temp){try{fs.rmSync(temp,{recursive:true,force:true});}catch{}}}
}
function stop(){if(!activeChild||activeChild.exitCode!==null)return false;stopRequested=true;
 if(process.platform==="win32"&&activeChild.pid){const killer=spawn("taskkill",["/pid",String(activeChild.pid),"/T","/F"],{windowsHide:true,stdio:"ignore"});killer.on("error",()=>activeChild?.kill());}
 else activeChild.kill("SIGTERM");return true;}
module.exports={runFile,stop};
