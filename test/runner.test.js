const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const runner = require("../src/runner");

function tempFile(extension, content) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "myterminal-test-"));
  const file = path.join(dir, "sample" + extension);
  fs.writeFileSync(file, content, "utf8");
  return { dir, file };
}

test("JavaScript Runner executes a real file and preserves UTF-8 output", async () => {
  const temp = tempFile(".js", 'console.log("MyTerminal test: فارسی");');
  const output = [];
  let exit;
  try {
    await runner.runFile(temp.file, item => output.push(item), result => { exit = result; });
    assert.equal(exit.code, 0);
    assert.match(output.map(item => item.text).join(""), /فارسی/);
  } finally {
    fs.rmSync(temp.dir, { recursive: true, force: true });
  }
});

test("unsupported extensions return a clear error", async () => {
  const temp = tempFile(".xyz", "not executable");
  try {
    await assert.rejects(
      runner.runFile(temp.file, () => {}, () => {}),
      /Runner اجرایی فعال نیست/
    );
  } finally {
    fs.rmSync(temp.dir, { recursive: true, force: true });
  }
});

test("missing files are rejected before process launch", async () => {
  await assert.rejects(
    runner.runFile(path.join(os.tmpdir(), "myterminal-file-does-not-exist.js"), () => {}, () => {}),
    /وجود ندارد/
  );
});
