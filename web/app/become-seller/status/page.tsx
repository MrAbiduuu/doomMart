import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getServerSession } from "@/lib/auth-session";
import { getUserRole } from "@/lib/rbac";
import { getSellerApplicationForUser } from "@/lib/seller-applications";

export const metadata: Metadata = {
  title: "Seller application status",
  description: "Check the status of your DoomMart seller application.",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDate(value: string | null): string {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

const STATUS_STYLES: Record<string, string> = {
  pending: "border-border bg-secondary text-secondary-foreground",
  approved: "border-primary/30 bg-primary/10 text-primary",
  rejected: "border-destructive/30 bg-destructive/10 text-destructive",
};

export default async function SellerApplicationStatusPage() {
  const session = await getServerSession();
  if (!session?.user) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent("/become-seller/status")}`);
  }

  const role = getUserRole(session.user);
  const application = await getSellerApplicationForUser(session.user.id);

  return (
    <main className="min-h-[65svh] px-5 py-12 sm:px-8 sm:py-16">
      <section className="mx-auto w-full max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">DoomMart sellers</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Seller application status</h1>
        <p className="mt-2 text-muted-foreground">Here is where your request to sell on DoomMart stands.</p>

        <div className="mt-8 rounded-2xl border border-border bg-card p-6">
          {role === "seller" || role === "admin" ? (
            <>
              <span className="inline-flex rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary capitalize">
                {role === "admin" ? "Administrator" : "Approved seller"}
              </span>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Your account already has seller access. Head to your dashboard to manage products and orders.
              </p>
              <Link href="/dashboard/seller" className="mt-5 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                Open seller dashboard
              </Link>
            </>
          ) : application ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-foreground">{application.storeName || "Your store"}</h2>
                <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${STATUS_STYLES[application.status] ?? STATUS_STYLES.pending}`}>
                  {application.status}
                </span>
              </div>
              {application.storeDescription ? (
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{application.storeDescription}</p>
              ) : null}
              <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Submitted</dt>
                  <dd className="font-medium text-foreground">{formatDate(application.createdAt)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Last update</dt>
                  <dd className="font-medium text-foreground">{formatDate(application.updatedAt)}</dd>
                </div>
                {application.rejectionReason ? (
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Admin note</dt>
                    <dd className="max-w-[60%] text-right font-medium text-destructive">{application.rejectionReason}</dd>
                  </div>
                ) : null}
              </dl>
              <Link href="/dashboard/buyer/become-seller" className="mt-5 inline-block rounded-lg border border-border px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-secondary">
                Manage application
              </Link>
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold text-foreground">No application yet</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Send us your store name and a short description of what you want to sell, and our admin team will review it.
              </p>
              <Link href="/dashboard/buyer/become-seller" className="mt-5 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                Apply to become a seller
              </Link>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
