import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

test("禁用同步或仅禁用微信时不查询微信草稿，启用时仍检查授权", (t) => {
  const cwd = mkdtempSync(path.join(tmpdir(), "syndicate-"));
  t.after(() => rmSync(cwd, { recursive: true }));
  mkdirSync(path.join(cwd, "docs/article"), { recursive: true });
  const file = "docs/article/note.md";
  const cli = fileURLToPath(new URL("./index.mjs", import.meta.url));
  const blockNetwork = 'globalThis.fetch = async () => { throw new Error("blocked-fetch"); };';
  function run(settings) {
    writeFileSync(path.join(cwd, file), `---\ntitle: Note\nsyndicate:\n  ${settings}\n---\nText\n`);
    return spawnSync(process.execPath, [
      "--import", "data:text/javascript," + encodeURIComponent(blockNetwork), cli, file,
    ], {
      cwd, encoding: "utf8",
      env: { WECHAT_APP_ID: "test", WECHAT_APP_SECRET: "test" },
    });
  }

  for (const settings of ["enabled: false", "wechat: false"]) {
    const result = run(settings);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /微信公众号: front matter 已禁用/);
    assert.match(result.stdout, settings === "enabled: false" ? /CSDN: front matter 已禁用/ : /CSDN: 未配置凭证/);
  }
  const enabled = run("wechat: true");
  assert.equal(enabled.status, 1);
  assert.match(enabled.stderr, /blocked-fetch/);
});
