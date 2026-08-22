import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("hero header exposes three animated navigation button wraps", () => {
  const source = fs.readFileSync(new URL("../web/src/main.jsx", import.meta.url), "utf8");
  const styles = fs.readFileSync(new URL("../web/src/styles.css", import.meta.url), "utf8");

  assert.equal((source.match(/className=\"button-wrap nav-button-wrap\"/g) || []).length, 3);
  assert.match(source, /className=\"button-shadow\"/);
  assert.match(styles, /\.nav-button-wrap\{/);
  assert.match(styles, /\.nav-button-wrap \.button-shadow\{/);
  assert.match(styles, /\.nav-button-wrap:hover/);
  assert.match(styles, /font-size:11px;line-height:1;padding:12px 20px/);
});
