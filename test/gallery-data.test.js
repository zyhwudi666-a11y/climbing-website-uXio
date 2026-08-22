import test from "node:test";
import assert from "node:assert/strict";
import { galleryFilters, galleryItems } from "../web/src/galleryData.js";

test("gallery uses popular database destinations and distinct difficulty groups", () => {
  assert.deepEqual(galleryFilters, ["全部", "轻徒步", "进阶线", "高强度"]);
  assert.deepEqual(
    galleryItems.map(({ label, level }) => [label, level]),
    [
      ["江西武功山", "高强度"],
      ["泰山", "进阶线"],
      ["黄山", "高强度"],
      ["云南虎跳峡", "进阶线"],
      ["山西五台山", "轻徒步"],
    ],
  );
});
