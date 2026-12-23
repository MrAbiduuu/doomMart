import "server-only";

const API_BASE_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000"
).replace(/\/$/, "");

export interface DoomBotMessage {
  role: "user" | "assistant";
  content: string;
}

export interface DoomBotAnswer {
  reply: string | null;
  error: string | null;
}

/** Server-to-server call to the Express API's Gemini-powered DoomBot endpoint. */
export async function askDoomBot(input: {
  messages: DoomBotMessage[];
  role: string;
  userName: string;
}): Promise<DoomBotAnswer> {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    return { reply: null, error: "DoomBot is not configured yet. Add AI_API_KEY to the web environment." };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/ai/chat`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-doommart-ai-key": apiKey,
        "x-user-role": input.role,
        "x-user-name": input.userName,
      },
      body: JSON.stringify({ messages: input.messages }),
      cache: "no-store",
    });
    const payload = (await response.json().catch(() => null)) as
      | { reply?: string; message?: string }
      | null;

    if (!response.ok || !payload?.reply) {
      return { reply: null, error: payload?.message || "DoomBot could not answer right now. Please try again." };
    }
    return { reply: payload.reply, error: null };
  } catch {
    return { reply: null, error: "DoomBot could not reach the AI service. Make sure the API is running." };
  }
}
