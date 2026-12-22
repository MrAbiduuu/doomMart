import { redirect } from "next/navigation";

export default function SellerAnalyticsRedirectPage() {
  redirect("/dashboard/seller/earnings");
}
