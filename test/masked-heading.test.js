import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("hero uses the React Bits MaskedHeading component", () => {
  const markup = fs.readFileSync(new URL("../web/src/main.jsx", import.meta.url), "utf8");
  const component = fs.readFileSync(new URL("../web/src/components/MaskedHeading/MaskedHeading.jsx", import.meta.url), "utf8");

  assert.match(markup, /MaskedHeading/);
  assert.match(component, /IntersectionObserver/);
  assert.match(component, /mediaType/);
});

test("hero uses the local mountain background asset", () => {
  const markup = fs.readFileSync(new URL("../web/src/main.jsx", import.meta.url), "utf8");
  const styles = fs.readFileSync(new URL("../web/src/styles.css", import.meta.url), "utf8");

  assert.match(markup, /\/images\/mountain-hero-user\.png/);
  assert.match(styles, /background-image:url\("\/images\/mountain-hero-user\.png"\)/);
});
