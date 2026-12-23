import { NextResponse } from "next/server";

import { logAdminAction } from "@/lib/admin/audit";
import { updateAdminUserStatus } from "@/lib/admin/users";
import { requireApiUser } from "@/lib/api-auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireApiUser(["admin"]);
  if (!auth.ok) {
    return auth.response;
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const blocked = body?.blocked;
  if (typeof blocked !== "boolean") {
    return NextResponse.json({ message: "blocked must be true or false." }, { status: 400 });
  }

  const result = await updateAdminUserStatus(id, blocked);
  if (result.ok) {
    await logAdminAction({
      actorId: auth.user.id,
      actorName: auth.user.name || auth.user.email || "DoomMart Admin",
      action: blocked ? "user.blocked" : "user.unblocked",
      targetType: "user",
      targetId: id,
    });
  }

  return NextResponse.json({ message: result.message }, { status: result.status });
}
