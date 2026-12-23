import "server-only";

import { ObjectId, type Document, type Filter } from "mongodb";
import { NextResponse } from "next/server";

import { getServerSession } from "@/lib/auth-session";
import { getDb } from "@/lib/db/mongodb";
import { getUserRole, type AppRole } from "@/lib/rbac";

export interface ApiUser {
  id: string;
  name: string | null;
  email: string | null;
  role: AppRole;
}

export type ApiAuthResult = { ok: true; user: ApiUser } | { ok: false; response: NextResponse };

async function isBlocked(userId: string): Promise<boolean> {
  try {
    const db = await getDb();
    const filter = (
      /^[a-f\d]{24}$/i.test(userId)
        ? { $or: [{ _id: new ObjectId(userId) }, { _id: userId }] }
        : { _id: userId }
    ) as unknown as Filter<Document>;
    const record = await db
      .collection("users")
      .findOne(filter, { projection: { banned: 1, blocked: 1, status: 1 } });
    if (!record) {
      return false;
    }
    return (
      record.banned === true ||
      record.blocked === true ||
      record.status === "blocked" ||
      record.status === "banned"
    );
  } catch {
    // Never block API access because the status lookup itself failed.
    return false;
  }
}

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
  if (await isBlocked(user.id)) {
    return { ok: false, response: NextResponse.json({ message: "This account is blocked." }, { status: 403 }) };
  }

  return {
    ok: true,
    user: { id: user.id, name: user.name ?? null, email: user.email ?? null, role },
  };
}
