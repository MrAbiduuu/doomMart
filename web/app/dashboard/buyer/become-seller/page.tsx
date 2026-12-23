import { requireServerRole } from "@/lib/auth-session";
import { getSellerApplicationForUser } from "@/lib/seller-applications";
import { SellerApplicationPanel } from "@/components/dashboard/buyer/seller-application-panel";

export default async function BuyerBecomeSellerPage() {
  const { session } = await requireServerRole(["buyer"], "/dashboard/buyer/become-seller");
  const application = await getSellerApplicationForUser(session.user.id);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart buyer dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Become a Seller</h2>
        <p className="text-sm text-muted-foreground">
          Send a request to the admin. Once approved, your account is upgraded to a seller account.
        </p>
      </header>

      <SellerApplicationPanel initialApplication={application} />
    </div>
  );
}
