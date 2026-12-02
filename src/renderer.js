const languages=[
{id:"python",name:"Python",extensions:[".py"],support:"executable",tool:"Python 3",category:"عمومی"},
{id:"javascript",name:"JavaScript",extensions:[".js",".mjs",".cjs"],support:"executable",tool:"Node.js",category:"وب"},
{id:"php",name:"PHP",extensions:[".php"],support:"executable",tool:"PHP",category:"وب"},
{id:"c",name:"C",extensions:[".c"],support:"compile-run",tool:"GCC",category:"عمومی"},
{id:"cpp",name:"C++",extensions:[".cpp",".cc",".cxx"],support:"compile-run",tool:"G++",category:"عمومی"},
{id:"java",name:"Java",extensions:[".java"],support:"compile-run",tool:"JDK",category:"عمومی",note:"کلاس ساده بدون package"},
{id:"typescript",name:"TypeScript",extensions:[".ts",".tsx"],support:"recognition",tool:"—",category:"وب"},
{id:"html",name:"HTML",extensions:[".html",".htm"],support:"recognition",tool:"مرورگر",category:"وب"},
{id:"css",name:"CSS",extensions:[".css"],support:"recognition",tool:"—",category:"وب"},
{id:"json",name:"JSON",extensions:[".json"],support:"display-only",tool:"—",category:"داده"},
{id:"yaml",name:"YAML",extensions:[".yaml",".yml"],support:"recognition",tool:"—",category:"داده"},
{id:"markdown",name:"Markdown",extensions:[".md",".markdown"],support:"recognition",tool:"—",category:"مستندات"}];
let selectedLanguage=null,currentFile="",activeFilter="all",problems=[];
const $=id=>document.getElementById(id),runnable=l=>l&&["executable","compile-run"].includes(l.support);
const label=s=>s==="executable"?"اجرای مستقیم":s==="compile-run"?"کامپایل و اجرا":s==="display-only"?"نمایش / اعتبارسنجی":"فقط شناسایی";
function renderLanguages(){const q=$("languageSearch").value.trim().toLowerCase(),shown=languages.filter(l=>(l.name+" "+l.extensions.join(" ")).toLowerCase().includes(q)&&(activeFilter==="all"||(activeFilter==="executable"?runnable(l):!runnable(l))));$("languageCount").textContent=shown.length;$("languageList").innerHTML=shown.map(l=>'<button type="button" class="language-item '+(selectedLanguage?.id===l.id?"selected":"")+'" data-id="'+l.id+'"><span class="language-left"><i class="lang-dot '+(!runnable(l)?"recognition":"")+'"></i>'+l.name+'</span><span class="tiny-tag">'+l.extensions[0]+'</span></button>').join("");document.querySelectorAll(".language-item").forEach(e=>e.addEventListener("click",()=>selectLanguage(e.dataset.id)));}
function selectLanguage(id){selectedLanguage=languages.find(l=>l.id===id)||null;renderLanguages();if(!selectedLanguage)return;const l=selectedLanguage;$("languageDetails").innerHTML='<div class="detail-title">'+l.name+'</div><div class="detail-row"><span>دسته‌بندی</span><strong>'+l.category+'</strong></div><div class="detail-row"><span>پسوندها</span><strong dir="ltr">'+l.extensions.join(" , ")+'</strong></div><div class="detail-row"><span>سطح پشتیبانی</span><strong class="'+(runnable(l)?"support":"recognition-text")+'">'+label(l.support)+'</strong></div><div class="detail-row"><span>ابزار لازم</span><strong dir="ltr">'+l.tool+'</strong></div>'+(l.note?'<div class="detail-row"><span>محدودیت</span><strong>'+l.note+'</strong></div>':"");$("languageBadge").textContent=l.name+" · "+label(l.support);}
function detect(file){const ext="."+file.split(".").pop().toLowerCase();return languages.find(l=>l.extensions.includes(ext))||null;}
function setFile(file){if(!file)return;currentFile=file;$("filePathInput").value=file;$("fileName").textContent=file.split(/[\\/]/).pop();$("filePath").textContent=file;const l=detect(file);if(l)selectLanguage(l.id);else{$("languageBadge").textContent="پسوند ناشناخته";$("languageDetails").innerHTML='<div class="empty-state">این پسوند در فهرست زبان‌ها تعریف نشده است.</div>';}$("runBtn").disabled=!runnable(l)||!$("stopBtn").disabled;append("system","فایل انتخاب شد: "+file+"\n");}
function append(stream,text){const e=document.createElement("div");e.className=stream;e.textContent=text;$("output").appendChild(e);$("output").scrollTop=$("output").scrollHeight;if(stream==="stderr"){problems.push(text);$("problems").textContent=problems.join("\n");}}
function clearOutput(){$("output").innerHTML="";problems=[];$("problems").textContent="هنوز خطایی ثبت نشده است.";}
function showPanel(id){document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.panel===id));document.querySelectorAll(".tab-panel").forEach(p=>{p.hidden=p.id!==id;p.classList.toggle("active",p.id===id);});}
async function runCurrent(){if(!currentFile||!runnable(detect(currentFile)))return;clearOutput();showPanel("outputPanel");$("runStatus").textContent="در حال اجرا";$("exitCode").textContent="در حال اجرا...";$("runBtn").disabled=true;$("stopBtn").disabled=false;$("appStatus").textContent="در حال اجرا";try{await window.myTerminal.runFile(currentFile);}catch(e){append("stderr",e.message||String(e));$("runStatus").textContent="خطا در شروع";$("runBtn").disabled=false;$("stopBtn").disabled=true;$("appStatus").textContent="خطا";}}
window.myTerminal.onOutput(p=>append(p.stream,p.text));
window.myTerminal.onExit(p=>{$("runStatus").textContent=p.stopped?"متوقف شد":p.code===0?"پایان موفق":"پایان با خطا";$("exitCode").textContent="Exit code: "+p.code+(p.phase==="compile"?" · Compile":"");$("runBtn").disabled=!runnable(detect(currentFile));$("stopBtn").disabled=true;$("appStatus").textContent=p.stopped?"متوقف شد":p.code===0?"اجرا کامل شد":"اجرا با خطا پایان یافت";append("system","\nفرایند پایان یافت؛ کد خروج: "+p.code+"\n");});
window.myTerminal.onOpenFile(setFile);
$("languageSearch").addEventListener("input",renderLanguages);
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{activeFilter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderLanguages();}));
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>showPanel(b.dataset.panel)));
$("runBtn").addEventListener("click",runCurrent);
$("stopBtn").addEventListener("click",async()=>{const stopped=await window.myTerminal.stopRun();append("system",stopped?"درخواست توقف فرایند ارسال شد.\n":"فرایند فعالی برای توقف وجود ندارد.\n");});
$("clearBtn").addEventListener("click",clearOutput);
$("copyBtn").addEventListener("click",async()=>{try{await window.myTerminal.copyText($("output").innerText);append("system","خروجی در کلیپ‌بورد کپی شد.\n");}catch(e){append("stderr","کپی خروجی ناموفق بود: "+e.message);}});
$("loadPathBtn").addEventListener("click",()=>setFile($("filePathInput").value.trim()));
$("filePathInput").addEventListener("keydown",e=>{if(e.key==="Enter")setFile(e.target.value.trim());});
$("openBtn").addEventListener("click",async()=>{try{const f=await window.myTerminal.openFile();if(f)setFile(f);}catch(e){append("stderr",e.message);}});
$("toolsBtn").addEventListener("click",async()=>{showPanel("toolsPanel");$("toolList").innerHTML='<div class="empty-state">در حال بررسی ابزارها...</div>';try{const tools=await window.myTerminal.detectTools();$("toolList").innerHTML=tools.map(t=>'<div class="tool-item"><div>'+t.name+'<small>'+t.version+'</small></div><span class="tool-state '+(t.installed?"ok":"no")+'">'+(t.installed?"نصب است":"یافت نشد")+'</span></div>').join("");}catch(e){$("toolList").textContent="بررسی ابزارها ناموفق بود: "+e.message;}});
renderLanguages();showPanel("outputPanel");
(async()=>{const f=await window.myTerminal.getInitialFile();if(f)setFile(f);})();
