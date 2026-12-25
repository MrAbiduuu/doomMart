import { GoogleGenAI } from "@google/genai";
let client = null;
/** Gemini model configured for DoomBot, e.g. `gemini-2.0-flash`. */
export function getGeminiModel() {
    return process.env.GEMINI_API_MODEL?.trim() || "gemini-2.0-flash";
}
export function isGeminiConfigured() {
    return Boolean(process.env.GEMINI_API_KEY?.trim());
}
/**
 * Lazily created Gemini client. Reading the environment inside the function
 * makes sure dotenv has already loaded `.env` when the first request arrives.
 */
export function getGeminiClient() {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
        throw new Error("Gemini is not configured.");
    }
    if (!client) {
        client = new GoogleGenAI({ apiKey });
    }
    return client;
}
