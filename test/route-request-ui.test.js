import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("home copy and request form match the route request workflow", () => {
  const source = fs.readFileSync(new URL("../web/src/main.jsx", import.meta.url), "utf8");
  const transition = fs.readFileSync(
    new URL("../web/src/components/CalmExitTransition/CalmExitTransition.jsx", import.meta.url),
    "utf8",
  );

  assert.match(transition, /人不应该困在方寸之间/);
  assert.match(transition, /用脚步丈量大地，在一次次远行里/);
  assert.match(transition, /活出想要的无拘无束/);
  assert.match(source, /提交名称，我们人工核实补充/);
  assert.match(source, /id="missing-mountain-name"/);
  assert.match(source, /id="missing-mountain-description"/);
  assert.match(source, /id="missing-mountain-contact"/);
  assert.match(source, /\/api\/route-requests/);
  assert.match(source, /body:\s*JSON\.stringify\(\{ mountainName, description, contact \}\)/);
  assert.match(source, /正在提交/);
  assert.match(source, /<SpecularButton[\s\S]*\{routeRequestLoading \? "提交中" : "我需要 ↗"\}<\/SpecularButton>/);
  assert.doesNotMatch(source, /<button type="submit" disabled=\{routeRequestLoading\}>我需要/);
  assert.doesNotMatch(source, /onSubmit=\{generateImage\}/);
});
