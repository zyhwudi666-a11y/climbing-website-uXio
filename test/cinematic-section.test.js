import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("cinematic calm section exposes four switchable video scenes", () => {
  const source = fs.readFileSync(
    new URL("../web/src/components/CinematicCalm/CinematicCalm.jsx", import.meta.url),
    "utf8",
  );
  assert.match(source, /videos\.map/);
  assert.match(source, /autoPlay/);
  assert.match(source, /muted/);
  assert.match(source, /setActiveScene/);
  assert.match(source, /liquid-glass/);
  assert.match(source, /prefers-reduced-motion/);
  assert.match(source, /setScrollProgress/);
  assert.match(source, /requestAnimationFrame/);
  assert.doesNotMatch(source, /cinematic-calm__cta/);

  const styles = fs.readFileSync(
    new URL("../web/src/components/CinematicCalm/CinematicCalm.css", import.meta.url),
    "utf8",
  );
  assert.match(styles, /position:sticky/);
  assert.match(styles, /min-height:300vh/);
});

test("home places cinematic calm section directly below hero", () => {
  const source = fs.readFileSync(
    new URL("../web/src/main.jsx", import.meta.url),
    "utf8",
  );
  const hero = source.indexOf('className="hero"');
  const cinematic = source.indexOf("<CinematicCalm />");
  const transition = source.indexOf("<CalmExitTransition />");
  assert.ok(hero !== -1 && cinematic > hero && cinematic < transition);
});

test("hero uses a GSAP scrub zoom stage before the cinematic section", () => {
  const source = fs.readFileSync(
    new URL("../web/src/main.jsx", import.meta.url),
    "utf8",
  );
  const styles = fs.readFileSync(
    new URL("../web/src/styles.css", import.meta.url),
    "utf8",
  );
  assert.match(source, /hero-scroll/);
  assert.match(source, /gsap\.timeline/);
  assert.match(source, /gsap\.registerPlugin\(ScrollTrigger\)/);
  assert.match(source, /gsap\.context/);
  assert.match(source, /scrub:\s*1/);
  assert.match(source, /pin:\s*true/);
  assert.match(source, /anticipatePin/);
  assert.match(source, /hero__image/);
  assert.match(source, /requestAnimationFrame\(\(\) => ScrollTrigger\.refresh\(\)\)/);
  assert.match(styles, /\.hero-scroll\{/);
  assert.match(styles, /\.hero-scroll \.hero\{/);
});
