import "server-only";

import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { getUserRole, type AppRole } from "@/lib/rbac";

export interface ApiUser {
  id: string;
  name: string | null;
  email: string | null;
  role: AppRole;
}

export type ApiAuthResult = { ok: true; user: ApiUser } | { ok: false; response: NextResponse };

/** Resolves the signed-in user for a route handler, enforcing an optional role allow-list. */
export async function requireApiUser(roles?: readonly AppRole[]): Promise<ApiAuthResult> {
  const session = await getServerSession();
  const user = session?.user;
  if (!user) {
    return { ok: false, response: NextResponse.json({ message: "Sign in required." }, { status: 401 }) };
  }

  const role = getUserRole(user);
  if (roles && !roles.includes(role)) {
    return { ok: false, response: NextResponse.json({ message: "You don't have access to this action." }, { status: 403 }) };
  }

  return {
    ok: true,
    user: { id: user.id, name: user.name ?? null, email: user.email ?? null, role },
  };
}
