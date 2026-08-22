import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("SplashCursor uses the official WebGL implementation and stays scoped to the hero", () => {
  const source = fs.readFileSync(
    new URL("../web/src/components/SplashCursor.jsx", import.meta.url),
    "utf8",
  );
  const main = fs.readFileSync(new URL("../web/src/main.jsx", import.meta.url), "utf8");
  assert.match(source, /getWebGLContext|webgl2/);
  assert.match(source, /requestAnimationFrame/);
  assert.match(source, /SPLAT_FORCE/);
  assert.match(source, /canvas/);
  assert.match(main, /<SplashCursor/);
  const heroStart = main.indexOf('className="hero"');
  const heroEnd = main.indexOf("</section>", heroStart);
  const cursor = main.indexOf("<SplashCursor");
  assert.ok(cursor > heroStart && cursor < heroEnd);
  assert.match(source, /pointerEvents:\s*'none'/);
  assert.match(source, /mixBlendMode:\s*'screen'/);
  assert.match(main, /SPLAT_RADIUS=\{0\.01\}/);
  assert.match(main, /SPLAT_FORCE=\{1000\}/);
  assert.match(main, /RAINBOW_MODE=\{false\}/);
  assert.match(main, /COLOR="#ffffff"/);
  assert.match(source, /IntersectionObserver|isVisible|visible/);
  assert.match(main, /containerRef=\{heroRef\}/);
  const cinematic = main.indexOf("<CinematicCalm />");
  assert.ok(cursor < cinematic);
});
