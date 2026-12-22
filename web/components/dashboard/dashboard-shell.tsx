import type { ReactNode } from "react";

import { DashboardNav, type DashboardNavItem } from "@/components/dashboard/dashboard-nav";
import type { AppRole } from "@/lib/rbac";

type DashboardShellProps = {
  role: AppRole;
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
  menuLabel: string;
  welcomeText: string;
  items: DashboardNavItem[];
  children: ReactNode;
};

const roleLabels: Record<AppRole, string> = {
  buyer: "buyer Account",
  seller: "seller Account",
  admin: "admin Account",
};

export function DashboardShell({
  role,
  user,
  menuLabel,
  welcomeText,
  items,
  children,
}: DashboardShellProps) {
  const name = user.name || "User";
  const email = user.email || "";
  const image = user.image || "";
  const initial = (name || email || "U").slice(0, 1).toUpperCase();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-primary/20 bg-card/70 p-5 shadow-[0_12px_40px_-30px_rgba(0,0,0,0.9)]">
          <div className="flex items-center gap-3">
            {image ? (
              <img
                src={image}
                alt={name}
                width={44}
                height={44}
                className="size-11 rounded-full border border-primary/30 object-cover"
              />
            ) : (
              <div className="inline-flex size-11 items-center justify-center rounded-full border border-primary/30 bg-secondary text-sm font-semibold text-primary">
                {initial}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{name}</p>
              <p className="truncate text-xs text-muted-foreground">{email}</p>
              <p className="mt-1 text-xs text-primary/90">{roleLabels[role]}</p>
            </div>
          </div>

          <div className="mt-6 border-t border-primary/15 pt-5">
            <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              {menuLabel}
            </p>
            <DashboardNav items={items} />
          </div>
        </aside>

        <section className="min-w-0 rounded-2xl border border-primary/20 bg-card/50 p-6 sm:p-8">
          <div className="border-b border-primary/15 pb-5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">{welcomeText}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Manage your account and activities from here.
            </p>
          </div>
          <div className="pt-6">{children}</div>
        </section>
      </div>
    </main>
  );
}
