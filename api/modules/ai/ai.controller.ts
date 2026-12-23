import { timingSafeEqual } from "node:crypto";
import type { Request, Response } from "express";
import { isGeminiConfigured } from "../../src/config/gemini/gemini.ts";
import aiService, { MAX_MESSAGE_LENGTH, MAX_MESSAGES } from "./ai.service.ts";
import type { DoomBotMessage, DoomBotRole } from "./ai.model.ts";

function isRole(value: unknown): value is DoomBotRole {
  return value === "buyer" || value === "seller" || value === "admin";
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

function parseMessages(value: unknown): DoomBotMessage[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_MESSAGES) {
    return null;
  }

  const messages: DoomBotMessage[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") {
      return null;
    }
    const record = entry as Record<string, unknown>;
    const content = typeof record.content === "string" ? record.content.trim() : "";
    if (!content || content.length > MAX_MESSAGE_LENGTH) {
      return null;
    }
    messages.push({ role: record.role === "assistant" ? "assistant" : "user", content });
  }

  if (messages[messages.length - 1]?.role !== "user") {
    return null;
  }
  return messages;
}

const chat = async (req: Request, res: Response) => {
  if (!hasValidKey(req)) {
    res.status(401).json({ message: "Unauthorized DoomBot request." });
    return;
  }
  if (!isGeminiConfigured()) {
    res.status(503).json({ message: "DoomBot is not configured. Add GEMINI_API_KEY to the API environment." });
    return;
  }

  const messages = parseMessages(req.body?.messages);
  if (!messages) {
    res.status(400).json({ message: "Send 1-20 chat messages, each up to 4000 characters, ending with the user's message." });
    return;
  }

  const rawRole = req.header("x-user-role");
  const role: DoomBotRole = isRole(rawRole) ? rawRole : "buyer";
  const userName = req.header("x-user-name")?.trim() || undefined;

  try {
    const reply = await aiService.chat({ messages, role, userName });
    res.json({ reply });
  } catch (error) {
    console.error("DoomBot chat failed:", error);
    const message =
      error instanceof Error && error.message === "Gemini is not configured."
        ? "DoomBot is not configured."
        : "DoomBot could not answer right now. Please try again.";
    res.status(502).json({ message });
  }
};

export default { chat };
