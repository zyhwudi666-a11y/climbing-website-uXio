import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("seed contains all 15 supplied destinations exactly once", () => {
  const seed = fs.readFileSync(new URL("../database/seed.sql", import.meta.url), "utf8");
  const names = ["江西武功山", "云南虎跳峡", "云南雨崩", "惠州罗浮山", "惠州四方山", "泰山", "华山", "五台山", "苏州穹窿山", "长沙岳麓山", "苏州虞山", "浙江杏梅尖", "南太行", "黄山", "北京香山"];
  for (const name of names) assert.equal(seed.match(new RegExp(`VALUES \\('${name}'\\)`, "g"))?.length, 1);
  assert.match(seed, /ON DUPLICATE KEY UPDATE/);
});
