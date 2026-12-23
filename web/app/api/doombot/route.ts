import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { askDoomBot, type DoomBotMessage } from "@/lib/doombot";
import { getUserRole } from "@/lib/rbac";

export const runtime = "nodejs";

const MAX_MESSAGES = 20;
const MAX_MESSAGE_LENGTH = 4000;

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

/** Chat endpoint for the DoomBot widget in the buyer, seller and admin dashboards. */
export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ message: "Sign in to chat with DoomBot." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const messages = parseMessages(body?.messages);
  if (!messages) {
    return NextResponse.json(
      { message: "Send 1-20 chat messages, each up to 4000 characters, ending with your message." },
      { status: 400 }
    );
  }

  const answer = await askDoomBot({
    messages,
    role: getUserRole(session.user),
    userName: session.user.name || "there",
  });
  if (answer.error || !answer.reply) {
    return NextResponse.json({ message: answer.error || "DoomBot could not answer right now." }, { status: 502 });
  }

  return NextResponse.json({ reply: answer.reply });
}
