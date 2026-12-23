import { NextResponse } from "next/server";

import { logAdminAction } from "@/lib/admin/audit";
import { APP_ROLE_VALUES, updateAdminUserRole, type AdminUserRole } from "@/lib/admin/users";
import { getServerSession } from "@/lib/auth-session";
import { getUserRole } from "@/lib/rbac";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getServerSession();
  const user = session?.user;
  if (!user || getUserRole(user) !== "admin") {
    return NextResponse.json({ message: "Admin access is required." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const role = typeof body?.role === "string" ? body.role : "";

  if (!(APP_ROLE_VALUES as readonly string[]).includes(role)) {
    return NextResponse.json(
      { message: "A valid role (buyer, seller or admin) is required." },
      { status: 400 }
    );
  }

  const result = await updateAdminUserRole(id, role as AdminUserRole);
  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  await logAdminAction({
    actorId: user.id,
    actorName: user.name || user.email || "DoomMart Admin",
    action: "user.role_changed",
    targetType: "user",
    targetId: id,
    metadata: { role },
  });

  return NextResponse.json({ message: result.message, role: result.role });
}
