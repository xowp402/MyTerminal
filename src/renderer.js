const languages = [
  {id:"python",name:"Python",extensions:[".py"],support:"executable",tool:"py -3",category:"عمومی"},
  {id:"javascript",name:"JavaScript",extensions:[".js",".mjs",".cjs"],support:"executable",tool:"Node.js",category:"وب"},
  {id:"php",name:"PHP",extensions:[".php"],support:"executable",tool:"PHP",category:"وب"},
  {id:"c",name:"C",extensions:[".c"],support:"compile-run",tool:"GCC",category:"عمومی"},
  {id:"cpp",name:"C++",extensions:[".cpp",".cc",".cxx"],support:"compile-run",tool:"G++",category:"عمومی"},
  {id:"java",name:"Java",extensions:[".java"],support:"compile-run",tool:"JDK",category:"عمومی",note:"کلاس بدون package"},
  {id:"typescript",name:"TypeScript",extensions:[".ts",".tsx"],support:"recognition",tool:"—",category:"وب"},
  {id:"html",name:"HTML",extensions:[".html",".htm"],support:"recognition",tool:"—",category:"وب"},
  {id:"css",name:"CSS",extensions:[".css"],support:"recognition",tool:"—",category:"وب"},
  {id:"json",name:"JSON",extensions:[".json"],support:"display-only",tool:"—",category:"داده"},
  {id:"yaml",name:"YAML",extensions:[".yaml",".yml"],support:"recognition",tool:"—",category:"داده"},
  {id:"markdown",name:"Markdown",extensions:[".md",".markdown"],support:"recognition",tool:"—",category:"مستندات"}
];
let selectedLanguage = null;
let currentFile = "";
let activeFilter = "all";
const $ = id => document.getElementById(id);
const supportLabel = s => s === "executable" ? "اجرای مستقیم" : s === "compile-run" ? "کامپایل و اجرا" : s === "display-only" ? "نمایش / اعتبارسنجی" : "فقط شناسایی";

function renderLanguages() {
  const query = $("languageSearch").value.trim().toLowerCase();
  const shown = languages.filter(l => {
    const matches = (l.name + " " + l.extensions.join(" ")).toLowerCase().includes(query);
    const executable = l.support === "executable" || l.support === "compile-run";
    return matches && (activeFilter === "all" || (activeFilter === "executable" ? executable : !executable));
  });
  $("languageCount").textContent = shown.length;
  $("languageList").innerHTML = shown.map(l => `<div class="language-item ${selectedLanguage?.id === l.id ? "selected" : ""}" data-id="${l.id}"><span class="language-left"><i class="lang-dot ${l.support === "recognition" || l.support === "display-only" ? "recognition" : ""}"></i>${l.name}</span><span class="tiny-tag">${l.extensions[0]}</span></div>`).join("");
  document.querySelectorAll(".language-item").forEach(el => el.addEventListener("click", () => selectLanguage(el.dataset.id)));
}
function selectLanguage(id) {
  selectedLanguage = languages.find(l => l.id === id);
  renderLanguages();
  const l = selectedLanguage;
  $("languageDetails").innerHTML = `<div class="detail-title">${l.name}</div><div class="detail-row"><span>دسته‌بندی</span><strong>${l.category}</strong></div><div class="detail-row"><span>پسوندها</span><strong dir="ltr">${l.extensions.join(" , ")}</strong></div><div class="detail-row"><span>سطح پشتیبانی</span><strong class="${l.support === "recognition" ? "recognition-text" : "support"}">${supportLabel(l.support)}</strong></div><div class="detail-row"><span>ابزار لازم</span><strong dir="ltr">${l.tool}</strong></div>${l.note ? `<div class="detail-row"><span>محدودیت</span><strong>${l.note}</strong></div>` : ""}`;
  $("languageBadge").textContent = l.name + " · " + supportLabel(l.support);
}
function detectLanguage(file) {
  const ext = "." + file.split(".").pop().toLowerCase();
  return languages.find(l => l.extensions.includes(ext)) || null;
}
function setFile(file) {
  if (!file) return;
  currentFile = file;
  $("filePathInput").value = file;
  $("fileName").textContent = file.split(/[\\/]/).pop();
  $("filePath").textContent = file;
  const lang = detectLanguage(file);
  if (lang) selectLanguage(lang.id);
  else $("languageBadge").textContent = "پسوند ناشناخته";
  $("runBtn").disabled = !lang || !["executable","compile-run"].includes(lang.support);
  appendOutput("system", "فایل انتخاب شد: " + file + "\n");
}
function appendOutput(stream, text) {
  const el = document.createElement("div");
  el.className = stream;
  el.textContent = text;
  $("output").appendChild(el);
  $("output").scrollTop = $("output").scrollHeight;
}
function clearOutput() { $("output").innerHTML = ""; }
async function runCurrent() {
  if (!currentFile) return;
  clearOutput();
  $("runStatus").innerHTML = '<i class="status-dot"></i> در حال اجرا';
  $("exitCode").textContent = "در حال اجرا...";
  $("runBtn").disabled = true;
  $("stopBtn").disabled = false;
  try { await window.myTerminal.runFile(currentFile); }
  catch (e) { appendOutput("stderr", e.message || String(e)); $("runStatus").textContent = "خطا"; $("runBtn").disabled = false; $("stopBtn").disabled = true; }
}
window.myTerminal.onOutput(payload => appendOutput(payload.stream, payload.text));
window.myTerminal.onExit(payload => {
  $("runStatus").innerHTML = payload.code === 0 ? '<i class="status-dot"></i> پایان موفق' : '<span style="color:#ef7777">● پایان با خطا</span>';
  $("exitCode").textContent = "Exit code: " + payload.code;
  $("runBtn").disabled = false;
  $("stopBtn").disabled = true;
  appendOutput("system", "\nفرایند پایان یافت؛ کد خروج: " + payload.code + "\n");
});
window.myTerminal.onOpenFile(setFile);
$("languageSearch").addEventListener("input", renderLanguages);
document.querySelectorAll(".filter").forEach(b => b.addEventListener("click", () => {
  activeFilter = b.dataset.filter;
  document.querySelectorAll(".filter").forEach(x => x.classList.toggle("active", x === b));
  renderLanguages();
}));
$("runBtn").addEventListener("click", runCurrent);
$("stopBtn").addEventListener("click", async () => { await window.myTerminal.stopRun(); appendOutput("system", "درخواست توقف ارسال شد.\n"); });
$("clearBtn").addEventListener("click", clearOutput);
$("copyBtn").addEventListener("click", async () => {
  const text = $("output").innerText;
  try { await navigator.clipboard.writeText(text); appendOutput("system", "خروجی کپی شد.\n"); } catch { appendOutput("stderr", "کپی خودکار در این محیط در دسترس نیست."); }
});
$("loadPathBtn").addEventListener("click", () => setFile($("filePathInput").value.trim()));
$("filePathInput").addEventListener("keydown", e => { if (e.key === "Enter") setFile(e.target.value.trim()); });
$("openBtn").addEventListener("click", () => appendOutput("system", "برای بازکردن فایل از مسیر بالا استفاده کن یا فایل را از Notepad++ ارسال کن.\n"));
$("toolsBtn").addEventListener("click", async () => {
  $("toolList").innerHTML = '<div class="empty-state">در حال بررسی ابزارها...</div>';
  const tools = await window.myTerminal.detectTools();
  $("toolList").innerHTML = tools.map(t => `<div class="tool-item"><div>${t.name}<small>${t.version}</small></div><span class="tool-state ${t.installed ? "ok" : "no"}">${t.installed ? "نصب است" : "یافت نشد"}</span></div>`).join("");
});
renderLanguages();
$("runBtn").disabled = true;
