import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

async function withServer(app, callback) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    const { port } = server.address();
    await callback(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

test("route request endpoint rejects an empty mountain name", async () => {
  await withServer(createApp({ routeRequestStore: async () => ({ id: 1 }) }), async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/route-requests`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mountainName: "  ", description: "山峰在云南" }),
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "mountainName is required" });
  });
});

test("route request endpoint stores a pending missing mountain", async () => {
  const routeRequestStore = async (request) => {
    assert.deepEqual(request, { mountainName: "格聂神山", description: "希望补充传统南线", contact: "13800000000" });
    return { id: 27 };
  };

  await withServer(createApp({ routeRequestStore }), async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/route-requests`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ mountainName: "格聂神山", description: "希望补充传统南线", contact: "13800000000" }),
    });

    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { id: 27, status: "pending" });
  });
});
