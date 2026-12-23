import type { ReactNode } from "react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireServerRole } from "@/lib/auth-session";

const items = [
  { label: "Overview", href: "/dashboard/seller" },
  { label: "DoomBot", href: "/dashboard/seller/doombot" },
  { label: "My Products", href: "/dashboard/seller/products" },
  { label: "Add Product", href: "/dashboard/seller/products/new" },
  { label: "Sales", href: "/dashboard/seller/sales" },
  { label: "Earnings", href: "/dashboard/seller/earnings" },
  { label: "Reviews", href: "/dashboard/seller/reviews" },
  { label: "Profile", href: "/dashboard/seller/profile" },
];

export default async function SellerDashboardLayout({ children }: { children: ReactNode }) {
  const { session } = await requireServerRole(["seller"], "/dashboard/seller");

  return (
    <DashboardShell
      role="seller"
      user={session.user}
      menuLabel="Seller Dashboard Menu"
      welcomeText="Welcome Back!"
      items={items}
    >
      {children}
    </DashboardShell>
  );
}
