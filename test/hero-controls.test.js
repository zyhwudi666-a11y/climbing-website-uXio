import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("route navigation focuses and highlights the hero destination field", () => {
  const main = fs.readFileSync(new URL("../web/src/main.jsx", import.meta.url), "utf8");
  const styles = fs.readFileSync(new URL("../web/src/styles.css", import.meta.url), "utf8");

  assert.match(main, /ref=\{destinationInputRef\}/);
  assert.match(main, /onClick=\{promptDestination\}>路线<\/button>/);
  assert.doesNotMatch(main, /<a href="#trails">路线<\/a>/);
  assert.match(main, /classList\.add\("is-prompted"\)/);
  assert.match(styles, /\.hero-destination\.is-prompted/);
  assert.match(styles, /@keyframes destination-prompt/);
});

test("hero explore control uses the enhanced glass button", () => {
  const main = fs.readFileSync(new URL("../web/src/main.jsx", import.meta.url), "utf8");
  const styles = fs.readFileSync(new URL("../web/src/styles.css", import.meta.url), "utf8");

  assert.match(main, /className="circle-cta__label">向下探索<\/span>/);
  assert.match(main, /className="circle-cta__arrow"/);
  assert.match(styles, /\.circle-cta__arrow/);
  assert.match(styles, /\.circle-cta::after/);
});
