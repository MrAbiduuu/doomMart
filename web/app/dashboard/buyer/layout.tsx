import type { ReactNode } from "react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireServerRole } from "@/lib/auth-session";

const items = [
  { label: "Overview", href: "/dashboard/buyer" },
  { label: "DoomBot", href: "/dashboard/buyer/doombot" },
  { label: "My Purchases", href: "/dashboard/buyer/purchases" },
  { label: "My Reviews", href: "/dashboard/buyer/reviews" },
  { label: "Become Seller", href: "/dashboard/buyer/become-seller" },
  { label: "Profile", href: "/dashboard/buyer/profile" },
];

export default async function BuyerDashboardLayout({ children }: { children: ReactNode }) {
  const { session } = await requireServerRole(["buyer"], "/dashboard/buyer");

  return (
    <DashboardShell
      role="buyer"
      user={session.user}
      menuLabel="Buyer Dashboard Menu"
      welcomeText="Happy Shopping!"
      items={items}
    >
      {children}
    </DashboardShell>
  );
}
