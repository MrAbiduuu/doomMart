import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getAuth } from "@/lib/auth";
import { getUserRole, type AppRole } from "@/lib/rbac";

export async function getServerSession() {
  const auth = await getAuth();
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireServerSession(callbackUrl = "/dashboard") {
  const session = await getServerSession();
  if (!session?.user) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return session;
}

export async function requireServerRole(roles: readonly AppRole[], callbackUrl = "/dashboard") {
  const session = await requireServerSession(callbackUrl);
  const role = getUserRole(session.user);
  if (!roles.includes(role)) {
    redirect("/");
  }
  return { session, role };
}
