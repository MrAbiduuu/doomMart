import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { getUserRole } from "@/lib/rbac";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session?.user || getUserRole(session.user) !== "seller") {
    return NextResponse.json({ message: "Seller sign-in is required." }, { status: 401 });
  }

  const apiUrl = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
  const apiKey = process.env.SELLER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ message: "Seller product submission is not configured." }, { status: 503 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ message: "The product form data could not be read." }, { status: 400 });
  }

  const upstream = await fetch(`${apiUrl}/api/v1/products`, {
    method: "POST",
    headers: {
      "x-doommart-seller-key": apiKey,
      "x-seller-id": session.user.id,
      "x-seller-name": session.user.name || session.user.email || "DoomMart Seller",
    },
    body: formData,
    cache: "no-store",
  }).catch(() => null);

  if (!upstream) {
    return NextResponse.json({ message: "Could not connect to the product backend." }, { status: 502 });
  }

  const payload = await upstream.json().catch(() => ({ message: "The product backend returned an invalid response." }));
  return NextResponse.json(payload, { status: upstream.status });
}
