import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { getUserRole } from "@/lib/rbac";
import { signServiceToken } from "@/lib/service-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session?.user || getUserRole(session.user) !== "seller") {
    return NextResponse.json({ message: "Seller sign-in is required." }, { status: 401 });
  }

  const apiUrl = (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ message: "The product form data could not be read." }, { status: 400 });
  }

  // Forward a short-lived, signed JWT; the API verifies it and derives identity/role.
  const token = signServiceToken({
    id: session.user.id,
    name: session.user.name ?? null,
    email: session.user.email ?? null,
    role: "seller",
  });

  const upstream = await fetch(`${apiUrl}/api/v1/products`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
    cache: "no-store",
  }).catch(() => null);

  if (!upstream) {
    return NextResponse.json({ message: "Could not connect to the product backend." }, { status: 502 });
  }

  const payload = await upstream.json().catch(() => ({ message: "The product backend returned an invalid response." }));
  return NextResponse.json(payload, { status: upstream.status });
}
