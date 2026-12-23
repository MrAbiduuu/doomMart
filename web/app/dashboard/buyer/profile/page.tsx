import { BuyerProfileForm } from "@/components/dashboard/buyer-profile-form";
import { requireServerRole } from "@/lib/auth-session";

export default async function BuyerProfilePage() {
  const { session } = await requireServerRole(["buyer"], "/dashboard/buyer/profile");
  const user = session.user;
  const profile = user as typeof user & { phone?: string | null; bio?: string | null };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">Account settings</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Your Profile</h2>
        <p className="text-sm text-muted-foreground">Manage the details shown on your DoomMart account.</p>
      </header>
      <BuyerProfileForm name={user.name || ""} email={user.email} phone={profile.phone || ""} bio={profile.bio || ""} />
    </div>
  );
}
