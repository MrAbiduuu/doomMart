import { NextResponse } from "next/server";

const API_BASE_URL = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000"
).replace(/\/$/, "");

export const runtime = "nodejs";

/** Server-to-server proxy to the Express recommendation endpoint (the AI key stays server-side). */
export async function POST(request: Request) {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ message: "AI recommendations are not configured yet." }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as { query?: unknown } | null;
  const query = typeof body?.query === "string" ? body.query.trim().slice(0, 300) : "";
  if (query.length < 2) {
    return NextResponse.json({ message: "Please enter at least two characters." }, { status: 400 });
  }

  const upstream = await fetch(`${API_BASE_URL}/api/v1/ai/recommendations`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-doommart-ai-key": apiKey },
    body: JSON.stringify({ query }),
    cache: "no-store",
  }).catch(() => null);

  if (!upstream) {
    return NextResponse.json({ message: "The AI service is unavailable right now. Make sure the API is running." }, { status: 502 });
  }

  const payload = await upstream.json().catch(() => ({}));
  return NextResponse.json(payload, { status: upstream.status });
}
