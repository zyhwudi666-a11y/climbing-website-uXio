import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("calm exit transition uses a scoped reversible GSAP scrub timeline", () => {
  const source = fs.readFileSync(
    new URL("../web/src/components/CalmExitTransition/CalmExitTransition.jsx", import.meta.url),
    "utf8",
  );
  const styles = fs.readFileSync(
    new URL("../web/src/components/CalmExitTransition/CalmExitTransition.css", import.meta.url),
    "utf8",
  );

  assert.match(source, /gsap\.context/);
  assert.match(source, /gsap\.matchMedia/);
  assert.match(source, /scrollTrigger/);
  assert.match(source, /scrub:\s*0\.8/);
  assert.match(source, /context\.revert/);
  assert.match(source, /media\.revert/);
  assert.equal((source.match(/className="calm-exit__arch /g) || []).length, 3);
  assert.match(source, /calm-landscape-blue\.jpg/);
  assert.match(source, /calm-landscape-sunset\.jpg/);
  assert.match(source, /calm-landscape-clouds\.jpg/);
  assert.match(source, /fromTo\(arches\[0\]/);
  assert.match(source, /fromTo\(arches\[1\]/);
  assert.match(source, /fromTo\(arches\[2\]/);
  assert.match(styles, /\.calm-exit__sticky\{[^}]*position:sticky/);
  assert.match(styles, /will-change:transform/);
  assert.match(styles, /prefers-reduced-motion:reduce/);
  const layout = fs.readFileSync(
    new URL("../web/src/components/CalmExitTransition/CalmExitTransitionLayout.css", import.meta.url),
    "utf8",
  );
  assert.match(layout, /left:\s*0[;\s\S]*left:\s*33\.333333%[;\s\S]*left:\s*66\.666666%/);
  assert.match(layout, /width:\s*33\.333333%/);
  assert.match(styles, /object-fit:cover/);
});

test("home places the calm exit transition between calm and trails", () => {
  const source = fs.readFileSync(new URL("../web/src/main.jsx", import.meta.url), "utf8");
  const calm = source.indexOf("<CinematicCalm />");
  const transition = source.indexOf("<CalmExitTransition />");
  const trails = source.indexOf('className="trails"');

  assert.ok(calm !== -1 && transition > calm && trails > transition);
});

test("hero pin refreshes downstream ScrollTrigger positions after mounting", () => {
  const source = fs.readFileSync(new URL("../web/src/main.jsx", import.meta.url), "utf8");
  const contextCreated = source.indexOf("const context = gsap.context");
  const refresh = source.indexOf("requestAnimationFrame(() => ScrollTrigger.refresh())", contextCreated);

  assert.ok(contextCreated !== -1 && refresh > contextCreated);
  assert.match(source, /cancelAnimationFrame\(refreshFrame\)/);
});
