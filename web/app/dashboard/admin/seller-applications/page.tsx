import { redirect } from "next/navigation";

export default function AdminSellerApplicationsRedirectPage() {
  redirect("/dashboard/admin/sellers");
}
