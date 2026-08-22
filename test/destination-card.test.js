import test from "node:test";
import assert from "node:assert/strict";
import { buildDestinationCards } from "../web/src/components/ui/destinationCardData.js";

test("destination cards stay hidden without search results", () => {
  assert.deepEqual(buildDestinationCards([]), []);
});

test("destination cards expose labeled route details", () => {
  const cards = buildDestinationCards([{
    id: 6,
    name: "泰山",
    routes: [{
      id: 6,
      name: "红门 → 中天门 → 十八盘 → 南天门 → 玉皇顶",
      difficulty: 3,
      distance: "约9.5km",
      elevationGain: null,
      duration: "4–6h",
    }],
  }]);

  assert.deepEqual(cards, [{
    id: "6-6",
    fields: [
      ["地点", "泰山"],
      ["路线", "红门 → 中天门 → 十八盘 → 南天门 → 玉皇顶"],
      ["推荐指数", "★★★☆☆"],
      ["总距离", "约9.5km"],
      ["累计爬升", "待补充"],
      ["预计耗时", "4–6h"],
    ],
  }]);
});
