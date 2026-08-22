import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("hero exposes a destination input with a SpecularButton submit", () => {
  const main = fs.readFileSync(new URL("../web/src/main.jsx", import.meta.url), "utf8");
  const button = fs.readFileSync(new URL("../web/src/components/SpecularButton.jsx", import.meta.url), "utf8");
  const buttonStyles = fs.readFileSync(new URL("../web/src/components/SpecularButton.css", import.meta.url), "utf8");
  const styles = fs.readFileSync(new URL("../web/src/styles.css", import.meta.url), "utf8");

  assert.match(main, /import SpecularButton from "\.\/components\/SpecularButton"/);
  assert.match(main, /className="hero-destination"/);
  assert.match(main, /id="destination"/);
  assert.match(main, /<SpecularButton[\s\S]*followMouse/);
  assert.match(main, /tintOpacity=\{0\.75\}/);
  assert.match(main, /shineSize=\{22\}/);
  assert.match(main, /\/api\/destinations\/search\?q=/);
  assert.match(main, /encodeURIComponent\(value\)/);
  assert.match(main, /import DestinationResultCards from "\.\/components\/ui\/ThreeDCard"/);
  assert.match(main, /<DestinationResultCards results=\{destinationResults\} \/>/);
  assert.match(main, /暂未收录这个目的地/);
  assert.match(button, /shineSize/);
  assert.match(button, /followMouse/);
  assert.match(button, /pointermove/);
  assert.match(styles, /\.hero-destination\{/);
  assert.match(styles, /\.hero-destination__input/);
  assert.match(styles, /\.hero-destination__results/);
  assert.match(styles, /\.hero-destination\{[^}]*left:50%/);
  assert.match(buttonStyles, /box-shadow/);
});
