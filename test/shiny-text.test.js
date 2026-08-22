import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("footer uses ShinyText and about navigation targets author contact", () => {
  const source = fs.readFileSync(new URL("../web/src/main.jsx", import.meta.url), "utf8");
  const component = fs.readFileSync(new URL("../web/src/components/ShinyText.jsx", import.meta.url), "utf8");

  assert.match(component, /from ['"]motion\/react['"]/);
  assert.match(component, /className=\{`shiny-text/);
  assert.match(source, /import ShinyText from ['"]\.\/components\/ShinyText['"]/);
  assert.match(source, /href="#author-contact"/);
  assert.match(source, /<footer[^>]*id="author-contact"/);
  assert.match(source, /<ShinyText[^>]*text="龙心LX"/);
  assert.match(source, /zyhwudi666@gmail\.com/);
});
