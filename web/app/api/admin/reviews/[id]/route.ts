import { NextResponse } from "next/server";

import { logAdminAction } from "@/lib/admin/audit";
import { proxyAdminAction } from "@/lib/admin/proxy";
import { getServerSession } from "@/lib/auth-session";
import { getUserRole } from "@/lib/rbac";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";

  if (!reason) {
    return NextResponse.json({ message: "A moderation reason is required." }, { status: 400 });
  }

  const response = await proxyAdminAction(`/api/v1/admin/reviews/${encodeURIComponent(id)}`, "DELETE", { reason });

  const session = await getServerSession();
  const user = session?.user;
  if (response.ok && user && getUserRole(user) === "admin") {
    await logAdminAction({
      actorId: user.id,
      actorName: user.name || user.email || "DoomMart Admin",
      action: "review.deleted",
      targetType: "review",
      targetId: id,
      reason,
    });
  }

  return response;
}
