import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

async function withServer(app, callback) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    await callback(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

test("destination search rejects an empty query", async () => {
  await withServer(createApp({ destinationSearch: async () => [] }), async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/destinations/search`);
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "q is required" });
  });
});

test("destination search returns matching routes", async () => {
  const result = [{
    id: 1,
    name: "江西武功山",
    routes: [{ id: 1, name: "龙山村 → 发云界 → 绝望坡 → 观音宕 → 金顶", difficulty: 4, distance: "约22km", elevationGain: "约1900–2250m", duration: "8–10h+ / 2天" }],
  }];
  await withServer(createApp({ destinationSearch: async ({ query }) => {
    assert.equal(query, "武功山");
    return result;
  } }), async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/destinations/search?q=${encodeURIComponent("武功山")}`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { results: result });
  });
});

test("destination search reports storage failures without leaking details", async () => {
  await withServer(createApp({ destinationSearch: async () => { throw new Error("secret db error"); } }), async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/destinations/search?q=泰山`);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: "destination search unavailable" });
  });
});
