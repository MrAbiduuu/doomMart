import type { Metadata } from "next";

import { requireServerSession } from "@/lib/auth-session";
import { getUserRole } from "@/lib/rbac";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const session = await requireServerSession("/dashboard");
  const role = getUserRole(session.user);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">Account</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">Dashboard</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Signed in as <span className="text-foreground">{session.user.email}</span>.
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        Role: <span className="font-medium text-foreground capitalize">{role}</span>
      </p>
    </main>
  );
}
