import test from "node:test";
import assert from "node:assert/strict";
import { getAccordionGrow } from "../web/src/components/AccordionGallery/accordionMath.js";

test("expanded item occupies the requested gallery ratio", () => {
  const grow = getAccordionGrow(5, 0.52);
  const resultingRatio = grow / (grow + 4);

  assert.ok(Math.abs(resultingRatio - 0.52) < 0.0001);
});

test("expanded ratio is clamped to a usable range", () => {
  assert.equal(getAccordionGrow(5, 2), getAccordionGrow(5, 0.9));
  assert.equal(getAccordionGrow(5, 0), getAccordionGrow(5, 0.2));
});
