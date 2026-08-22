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

test("health endpoint reports the API is running", async () => {
  await withServer(createApp({ imageGenerator: async () => ({}) }), async (baseUrl) => {
    const response = await fetch(`${baseUrl}/health`);

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
  });
});

test("image endpoint rejects an empty prompt", async () => {
  await withServer(createApp({ imageGenerator: async () => ({}) }), async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/image`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ prompt: "   " })
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: "prompt is required" });
  });
});

test("image endpoint returns a generated image", async () => {
  const imageGenerator = async ({ prompt, size }) => {
    assert.equal(prompt, "a mountain trail at sunrise");
    assert.equal(size, "1024x1024");
    return { data: [{ b64_json: "encoded-image" }] };
  };

  await withServer(createApp({ imageGenerator }), async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/image`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ prompt: "a mountain trail at sunrise" })
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      image: "data:image/png;base64,encoded-image"
    });
  });
});
