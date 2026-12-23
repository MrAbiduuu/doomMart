import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { getUserRole } from "@/lib/rbac";
import { reviewSellerApplication } from "@/lib/seller-applications";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerSession();
  const user = session?.user;
  if (!user || getUserRole(user) !== "admin") {
    return NextResponse.json({ message: "Admin access is required." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";
  if (!reason) {
    return NextResponse.json({ message: "A rejection reason is required." }, { status: 400 });
  }

  const { id } = await context.params;
  const result = await reviewSellerApplication({
    applicationId: id,
    action: "reject",
    reason,
    adminId: user.id,
    adminName: user.name || user.email || "DoomMart Admin",
  });

  return NextResponse.json({ message: result.message }, { status: result.status });
}
