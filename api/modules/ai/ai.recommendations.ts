import { timingSafeEqual } from "node:crypto";
import type { Request, Response } from "express";
import { getGeminiClient, getGeminiModel, isGeminiConfigured } from "../../src/config/gemini/gemini.ts";
import productsService from "../products/products.service.ts";
import type { Product } from "../products/products.model.ts";

const MAX_QUERY_LENGTH = 300;
const MAX_CATALOG = 60;
const MAX_RESULTS = 6;
const MODEL_TIMEOUT_MS = 12_000;
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 20;

export interface RecommendationProduct {
  id: string;
  name: string;
  category?: string;
  price?: number;
  imageURL?: string;
  shortDescription?: string;
}

export interface RecommendationResult {
  products: RecommendationProduct[];
  source: "gemini" | "fallback";
}

const hits = new Map<string, { count: number; resetAt: number }>();

/** Small in-memory rate limit so AI calls can't be hammered. */
function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
    return true;
  }
  entry.count += 1;
  return false;
}

function hasValidKey(req: Request): boolean {
  const expectedKey = process.env.AI_API_KEY || "";
  const receivedKey = req.header("x-doommart-ai-key") || "";
  return (
    Boolean(expectedKey) &&
    expectedKey.length === receivedKey.length &&
    timingSafeEqual(Buffer.from(expectedKey), Buffer.from(receivedKey))
  );
}

function toRecommendation(product: Product): RecommendationProduct {
  return {
    id: String(product._id ?? product.slug),
    name: product.name,
    category: product.category,
    price: product.price,
    imageURL: product.imageURL,
    shortDescription: product.shortDescription ?? product.description?.slice(0, 140),
  };
}

function keywordFallback(products: Product[], query: string): Product[] {
  const terms = query.toLowerCase().split(/[^a-z0-9]+/).filter((term) => term.length > 1);
  const scored = products.map((product) => {
    const haystack = `${product.name} ${product.category ?? ""} ${product.shortDescription ?? ""} ${product.description ?? ""} ${(product.tags ?? []).join(" ")}`.toLowerCase();
    const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0);
    return { product, score };
  });

  const matches = scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.product);

  return (matches.length > 0 ? matches : [...products].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))).slice(0, MAX_RESULTS);
}

/** Pulls a JSON array of ids out of the model output, tolerating markdown fences. */
function parseIds(text: string): string[] {
  const match = text.replace(/```(?:json)?/gi, "").match(/\[[\s\S]*\]/);
  if (!match) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(match[0]);
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === "string") : [];
  } catch {
    return [];
  }
}

async function askGemini(query: string, products: Product[]): Promise<string[]> {
  const catalog = products
    .slice(0, MAX_CATALOG)
    .map((product) => `${String(product._id ?? product.slug)} | ${product.name} | ${product.category ?? ""} | $${product.price ?? 0} | ${(product.shortDescription ?? "").slice(0, 90)}`)
    .join("\n");

  const prompt = [
    "You are DoomMart's product assistant for a digital marketplace.",
    `Choose at most ${MAX_RESULTS} products from the catalog that best match the shopper's request.`,
    `Shopper request: "${query}"`,
    "Catalog (id | name | category | price | description):",
    catalog,
    "Respond with ONLY a JSON array of product id strings, best match first. Never invent ids.",
  ].join("\n");

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("AI request timed out.")), MODEL_TIMEOUT_MS);
  });

  try {
    const response = await Promise.race([
      getGeminiClient().models.generateContent({ model: getGeminiModel(), contents: prompt }),
      timeout,
    ]);
    return parseIds(response.text ?? "");
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

/** POST /api/v1/ai/recommendations - suggests real approved products for a shopper's query. */
const recommend = async (req: Request, res: Response): Promise<void> => {
  if (!hasValidKey(req)) {
    res.status(401).json({ message: "Unauthorized AI request." });
    return;
  }
  if (isRateLimited(req.ip ?? "unknown")) {
    res.status(429).json({ message: "Too many AI requests. Please try again in a minute." });
    return;
  }

  const query = typeof req.body?.query === "string" ? req.body.query.trim().slice(0, MAX_QUERY_LENGTH) : "";
  if (query.length < 2) {
    res.status(400).json({ message: "Please enter at least two characters." });
    return;
  }

  try {
    const products = await productsService.getAllProducts();
    if (products.length === 0) {
      res.json({ products: [], source: "fallback" } satisfies RecommendationResult);
      return;
    }

    if (isGeminiConfigured()) {
      try {
        const ids = await askGemini(query, products);
        const byId = new Map(products.map((product) => [String(product._id ?? product.slug), product]));
        const verified = ids
          .map((id) => byId.get(id))
          .filter((product): product is Product => Boolean(product))
          .slice(0, MAX_RESULTS)
          .map(toRecommendation);
        if (verified.length > 0) {
          res.json({ products: verified, source: "gemini" } satisfies RecommendationResult);
          return;
        }
      } catch {
        // Fall through to keyword matching when the model fails.
      }
    }

    res.json({ products: keywordFallback(products, query).map(toRecommendation), source: "fallback" } satisfies RecommendationResult);
  } catch {
    res.status(500).json({ message: "Recommendations failed. Please try again." });
  }
};

export default { recommend };
