const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

let activeChild = null;
let activeCompileChild = null;

function sendOutput(emit, stream, chunk) {
  emit({ stream, text: chunk.toString("utf8") });
}

function spawnTracked(command, args, cwd, emit) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      windowsHide: true,
      shell: false,
      env: { ...process.env, PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1", FORCE_COLOR: "0" }
    });
    activeChild = child;
    child.stdout.on("data", chunk => sendOutput(emit, "stdout", chunk));
    child.stderr.on("data", chunk => sendOutput(emit, "stderr", chunk));
    child.once("error", reject);
    child.once("close", (code, signal) => {
      if (activeChild === child) activeChild = null;
      resolve({ code, signal });
    });
  });
}

async function runFile(filePath, emit, onExit) {
  if (!filePath || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    throw new Error("فایل انتخاب‌شده وجود ندارد.");
  }

  const fullPath = path.resolve(filePath);
  const ext = path.extname(fullPath).toLowerCase();
  const cwd = path.dirname(fullPath);
  const name = path.basename(fullPath);
  let command;
  let args;
  let tempDir;

  emit({ stream: "system", text: "شروع: " + name + "\n" });

  if (ext === ".py") {
    command = "py";
    args = ["-3", fullPath];
  } else if (ext === ".js" || ext === ".mjs" || ext === ".cjs") {
    command = "node";
    args = [fullPath];
  } else if (ext === ".php") {
    command = "php";
    args = [fullPath];
  } else if (ext === ".c" || ext === ".cpp" || ext === ".cc" || ext === ".cxx") {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "myterminal-"));
    const outputPath = path.join(tempDir, "program.exe");
    const compiler = ext === ".c" ? "gcc" : "g++";
    const compileArgs = [fullPath, "-o", outputPath, "-O0", "-g"];
    emit({ stream: "system", text: "کامپایل با " + compiler + "...\n" });
    const compiled = await spawnTracked(compiler, compileArgs, cwd, emit);
    if (compiled.code !== 0) {
      onExit({ code: compiled.code, phase: "compile" });
      return;
    }
    command = outputPath;
    args = [];
  } else if (ext === ".java") {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "myterminal-java-"));
    const classMatch = fs.readFileSync(fullPath, "utf8").match(/\b(?:public\s+)?class\s+([A-Za-z_$][\w$]*)/);
    if (!classMatch) throw new Error("نام کلاس Java پیدا نشد.");
    const className = classMatch[1];
    emit({ stream: "system", text: "کامپایل Java...\n" });
    const compiled = await spawnTracked("javac", ["-encoding", "UTF-8", "-d", tempDir, fullPath], cwd, emit);
    if (compiled.code !== 0) {
      onExit({ code: compiled.code, phase: "compile" });
      return;
    }
    command = "java";
    args = ["-Dfile.encoding=UTF-8", "-cp", tempDir, className];
  } else {
    throw new Error("برای این پسوند Runner اجرایی فعال نیست: " + ext);
  }

  const result = await spawnTracked(command, args, cwd, emit);
  onExit({ ...result, phase: "run" });
  if (tempDir) {
    try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
  }
}

function stop() {
  if (activeChild && !activeChild.killed) {
    activeChild.kill();
    return true;
  }
  return false;
}

module.exports = { runFile, stop };
