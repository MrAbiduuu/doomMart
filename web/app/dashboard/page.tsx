import { redirect } from "next/navigation";

import { requireServerSession } from "@/lib/auth-session";
import { getUserRole } from "@/lib/rbac";

export default async function DashboardPage() {
  const session = await requireServerSession("/dashboard");
  const role = getUserRole(session.user);

  if (role === "admin") redirect("/dashboard/admin");
  if (role === "seller") redirect("/dashboard/seller");
  redirect("/dashboard/buyer");
}
