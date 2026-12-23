import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { getUserRole } from "@/lib/rbac";
import { getSellerApplicationForUser, submitSellerApplication } from "@/lib/seller-applications";

export const runtime = "nodejs";

/** Current seller request of the signed-in buyer (used for live status polling). */
export async function GET() {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  }

  const application = await getSellerApplicationForUser(session.user.id);
  return NextResponse.json(
    { application },
    { headers: { "cache-control": "no-store" } }
  );
}

/** Sends a new "become a seller" request to the admin. */
export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ message: "Sign in required." }, { status: 401 });
  }
  if (getUserRole(session.user) !== "buyer") {
    return NextResponse.json({ message: "Only buyer accounts can apply to become a seller." }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const result = await submitSellerApplication({
    userId: session.user.id,
    userName: session.user.name || "DoomMart buyer",
    userEmail: session.user.email || "",
    storeName: typeof body?.storeName === "string" ? body.storeName : "",
    storeDescription: typeof body?.storeDescription === "string" ? body.storeDescription : "",
  });

  return NextResponse.json(
    { message: result.message, application: result.application ?? null },
    { status: result.status }
  );
}
