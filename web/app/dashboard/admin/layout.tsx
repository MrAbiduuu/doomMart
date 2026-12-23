import type { ReactNode } from "react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireServerRole } from "@/lib/auth-session";

const items = [
  { label: "Overview", href: "/dashboard/admin" },
  { label: "DoomBot", href: "/dashboard/admin/doombot" },
  { label: "Users", href: "/dashboard/admin/users" },
  { label: "Seller Applications", href: "/dashboard/admin/sellers" },
  { label: "Products", href: "/dashboard/admin/products" },
  { label: "Orders", href: "/dashboard/admin/orders" },
  { label: "Payments", href: "/dashboard/admin/payments" },
  { label: "Reviews", href: "/dashboard/admin/reviews" },
  { label: "Profile", href: "/dashboard/admin/profile" },
];

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const { session } = await requireServerRole(["admin"], "/dashboard/admin");

  return (
    <DashboardShell
      role="admin"
      user={session.user}
      menuLabel="Admin Dashboard Menu"
      welcomeText="Welcome Back!"
      items={items}
    >
      {children}
    </DashboardShell>
  );
}
