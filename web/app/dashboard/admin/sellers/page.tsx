import Link from "next/link";

import { ApplicationReviewActions } from "@/components/dashboard/admin/application-review-actions";
import { StatCard } from "@/components/dashboard/seller/stat-card";
import { StatusBadge } from "@/components/dashboard/seller/status-badge";
import { getAdminApplications, type AdminApplication } from "@/lib/admin/applications";

type AdminSellersSearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_LIMIT = 10;

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function formatDate(value: string | null): string {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function pageHref(current: { status?: string }, page?: number): string {
  const params = new URLSearchParams();
  if (current.status) {
    params.set("status", current.status);
  }
  if (page && page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return `/dashboard/admin/sellers${query ? `?${query}` : ""}`;
}

function ApplicationRow({ application }: { application: AdminApplication }) {
  return (
    <tr className="border-t border-border align-top transition-colors hover:bg-muted/40">
      <td className="px-4 py-3">
        <p className="font-medium text-foreground">{application.applicantName}</p>
        {application.applicantEmail ? (
          <p className="mt-0.5 text-xs text-muted-foreground">{application.applicantEmail}</p>
        ) : null}
      </td>
      <td className="px-4 py-3 text-foreground">{application.storeName || "—"}</td>
      <td className="max-w-[280px] px-4 py-3 text-muted-foreground">
        <p className="line-clamp-3">{application.description || "—"}</p>
      </td>
      <td className="px-4 py-3 text-muted-foreground">{formatDate(application.createdAt)}</td>
      <td className="px-4 py-3">
        <StatusBadge status={application.status} />
        {application.rejectionReason ? (
          <p className="mt-1 max-w-[200px] text-xs text-destructive">{application.rejectionReason}</p>
        ) : null}
      </td>
      <td className="px-4 py-3">
        <ApplicationReviewActions applicationId={application.id} status={application.status} />
      </td>
    </tr>
  );
}

export default async function AdminSellersPage({ searchParams }: { searchParams: AdminSellersSearchParams }) {
  const params = await searchParams;
  const status = firstParam(params.status);
  const page = Number.parseInt(firstParam(params.page), 10) || 1;
  const limit = Number.parseInt(firstParam(params.limit), 10) || PAGE_LIMIT;

  const { applications, total, counts, error } = await getAdminApplications({ status, page, limit });

  const statusLinks = [
    { value: "", label: "All" },
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
  ];
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart admin dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Seller Applications</h2>
        <p className="text-sm text-muted-foreground">Review requests from buyers who want to sell on DoomMart.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Applications" value={counts ? counts.total : total} hint="All requests" />
        <StatCard label="Pending" value={counts ? counts.pending : "—"} hint="Awaiting review" />
        <StatCard label="Approved" value={counts ? counts.approved : "—"} hint="Now sellers" />
        <StatCard label="Rejected" value={counts ? counts.rejected : "—"} hint="Not approved" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-foreground">Status:</span>
        {statusLinks.map((link) => (
          <Link
            key={link.value || "all"}
            href={pageHref({ status: link.value }, 1)}
            className={
              status === link.value
                ? "rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                : "rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            }
          >
            {link.label}
          </Link>
        ))}
      </div>

      {error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Applications couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Link href="/dashboard/admin/sellers" className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            Retry
          </Link>
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">No applications found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {status ? "No applications with this status." : "No seller applications have been submitted yet."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Applicant</th>
                  <th className="px-4 py-3 font-medium">Store Name</th>
                  <th className="px-4 py-3 font-medium">Store Description</th>
                  <th className="px-4 py-3 font-medium">Application Date</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((application) => (
                  <ApplicationRow key={application.id} application={application} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {total > 0 && totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <Link href={pageHref({ status }, page - 1)} className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page <= 1 ? "pointer-events-none opacity-50" : ""}`}>
            Previous
          </Link>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages} · {total} applications
          </span>
          <Link href={pageHref({ status }, page + 1)} className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page >= totalPages ? "pointer-events-none opacity-50" : ""}`}>
            Next
          </Link>
        </div>
      ) : null}
    </div>
  );
}
