import express from "express";
import OpenAI from "openai";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { saveRouteRequest } from "./routeRequests.js";
import { searchDestinations } from "./destinations.js";

const supportedSizes = new Set(["1024x1024", "1536x1024", "1024x1536"]);

async function generateWithOpenAI({ prompt, size }) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return openai.images.generate({
    model: "gpt-image-2",
    prompt,
    size
  });
}

export function createApp({ imageGenerator, routeRequestStore, destinationSearch } = {}) {
  const app = express();
  const generateImage = imageGenerator ?? generateWithOpenAI;
  const storeRouteRequest = routeRequestStore ?? saveRouteRequest;
  const findDestinations = destinationSearch ?? searchDestinations;

  app.use(express.json({ limit: "1mb" }));

  const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../web/dist");
  app.use(express.static(webRoot));

  app.get("/health", (_request, response) => {
    response.json({ ok: true });
  });

  app.post("/api/image", async (request, response) => {
    const prompt = typeof request.body?.prompt === "string" ? request.body.prompt.trim() : "";
    const size = request.body?.size ?? "1024x1024";

    if (!prompt) {
      return response.status(400).json({ error: "prompt is required" });
    }

    if (!supportedSizes.has(size)) {
      return response.status(400).json({ error: "unsupported size" });
    }

    try {
      const result = await generateImage({ prompt, size });
      const base64Image = result.data?.[0]?.b64_json;

      if (!base64Image) {
        return response.status(502).json({ error: "image generation returned no image" });
      }

      return response.json({ image: `data:image/png;base64,${base64Image}` });
    } catch (error) {
      console.error(error);
      return response.status(502).json({ error: "image generation failed" });
    }
  });

  app.get("/api/destinations/search", async (request, response) => {
    const query = typeof request.query.q === "string" ? request.query.q.trim() : "";
    if (!query) return response.status(400).json({ error: "q is required" });
    if (query.length > 100) return response.status(400).json({ error: "q is too long" });

    try {
      return response.json({ results: await findDestinations({ query }) });
    } catch (error) {
      console.error(error);
      return response.status(503).json({ error: "destination search unavailable" });
    }
  });

  app.post("/api/route-requests", async (request, response) => {
    const mountainName = typeof request.body?.mountainName === "string" ? request.body.mountainName.trim() : "";
    const description = typeof request.body?.description === "string" ? request.body.description.trim() : "";
    const contact = typeof request.body?.contact === "string" ? request.body.contact.trim() : "";

    if (!mountainName) return response.status(400).json({ error: "mountainName is required" });
    if (mountainName.length > 120) return response.status(400).json({ error: "mountainName is too long" });
    if (description.length > 2000) {
      return response.status(400).json({ error: "description is too long" });
    }
    if (contact.length > 255) return response.status(400).json({ error: "contact is too long" });

    try {
      const result = await storeRouteRequest({ mountainName, description, contact });
      return response.status(201).json({ id: result.id, status: "pending" });
    } catch (error) {
      console.error(error);
      return response.status(503).json({ error: "route request storage unavailable" });
    }
  });

  app.get("*splat", (_request, response) => {
    response.sendFile(path.join(webRoot, "index.html"), (error) => {
      if (error && !response.headersSent) response.status(404).end();
    });
  });

  return app;
}
