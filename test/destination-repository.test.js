import test from "node:test";
import assert from "node:assert/strict";
import { searchDestinations } from "../src/destinations.js";

test("destination repository groups route rows under each peak", async () => {
  const database = {
    execute: async (_sql, values) => {
      assert.deepEqual(values, ["%武功山%", "%武功山%", "%武功山%"]);
      return [[
        { peak_id: 1, peak_name: "江西武功山", route_id: 11, route_name: "龙山村 → 金顶", difficulty_level: 4, distance_label: "约22km", elevation_gain_label: "约1900–2250m", duration_label: "8–10h+ / 2天" },
        { peak_id: 1, peak_name: "江西武功山", route_id: 12, route_name: "明月山 → 金顶", difficulty_level: 3, distance_label: "约18km", elevation_gain_label: "约1500m", duration_label: "7h" },
      ]];
    },
  };

  const results = await searchDestinations({ query: "武功山", database });
  assert.equal(results.length, 1);
  assert.equal(results[0].name, "江西武功山");
  assert.deepEqual(results[0].routes[0], {
    id: 11,
    name: "龙山村 → 金顶",
    difficulty: 4,
    distance: "约22km",
    elevationGain: "约1900–2250m",
    duration: "8–10h+ / 2天",
  });
  assert.equal(results[0].routes.length, 2);
});
