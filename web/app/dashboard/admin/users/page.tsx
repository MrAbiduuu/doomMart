import Link from "next/link";

import { UserRoleActions } from "@/components/dashboard/admin/user-role-actions";
import { StatCard } from "@/components/dashboard/seller/stat-card";
import { getAdminUsers, type AdminUser } from "@/lib/admin/users";

type AdminUsersSearchParams = Promise<Record<string, string | string[] | undefined>>;

const PAGE_LIMIT = 10;

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function formatDate(value: string | null): string {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

function RoleBadge({ role }: { role: AdminUser["role"] }) {
  const styles: Record<AdminUser["role"], string> = {
    admin: "border-primary/30 bg-primary/10 text-primary",
    seller: "border-border bg-secondary text-secondary-foreground",
    buyer: "border-border bg-background text-muted-foreground",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${styles[role]}`}>
      {role}
    </span>
  );
}

function StatusBadge({ status }: { status: AdminUser["status"] }) {
  return status === "blocked" ? (
    <span className="inline-flex items-center rounded-full border border-destructive/30 bg-destructive/10 px-2.5 py-1 text-xs font-medium text-destructive">
      Blocked
    </span>
  ) : (
    <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
      Active
    </span>
  );
}

function pageHref(current: { q?: string; role?: string; status?: string }, page?: number): string {
  const params = new URLSearchParams();
  if (current.q) {
    params.set("q", current.q);
  }
  if (current.role) {
    params.set("role", current.role);
  }
  if (current.status) {
    params.set("status", current.status);
  }
  if (page && page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return `/dashboard/admin/users${query ? `?${query}` : ""}`;
}

function UserRow({ user }: { user: AdminUser }) {
  const initial = (user.name || user.email || "U").slice(0, 1).toUpperCase();

  return (
    <tr className="border-t border-border transition-colors hover:bg-muted/40">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          {user.image ? (
            <img
              src={user.image}
              alt={user.name}
              width={32}
              height={32}
              className="size-8 rounded-full border border-border object-cover"
            />
          ) : (
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-secondary text-xs font-semibold text-primary">
              {initial}
            </span>
          )}
          <span className="font-medium text-foreground">{user.name}</span>
        </div>
      </td>
      <td className="px-4 py-3 text-muted-foreground">{user.email || "—"}</td>
      <td className="px-4 py-3">
        <RoleBadge role={user.role} />
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={user.status} />
      </td>
      <td className="px-4 py-3 text-muted-foreground">{formatDate(user.createdAt)}</td>
      <td className="px-4 py-3">
        <UserRoleActions userId={user.id} role={user.role} blocked={user.status === "blocked"} />
      </td>
    </tr>
  );
}

export default async function AdminUsersPage({ searchParams }: { searchParams: AdminUsersSearchParams }) {
  const params = await searchParams;
  const search = firstParam(params.q).trim();
  const role = firstParam(params.role);
  const status = firstParam(params.status);
  const page = Number.parseInt(firstParam(params.page), 10) || 1;
  const limit = Number.parseInt(firstParam(params.limit), 10) || PAGE_LIMIT;

  const { users, total, counts, error } = await getAdminUsers({ search, role, status, page, limit });

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const roleLinks = [
    { value: "", label: "All roles" },
    { value: "buyer", label: "Buyers" },
    { value: "seller", label: "Sellers" },
    { value: "admin", label: "Admins" },
  ];
  const statusLinks = [
    { value: "", label: "Any status" },
    { value: "active", label: "Active" },
    { value: "blocked", label: "Blocked" },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart admin dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Users</h2>
        <p className="text-sm text-muted-foreground">Every registered account on the platform.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Users" value={counts ? counts.total : total} hint="All registered accounts" />
        <StatCard label="Buyers" value={counts ? counts.buyers : "—"} hint="Buyer role" />
        <StatCard label="Sellers" value={counts ? counts.sellers : "—"} hint="Seller role" />
        <StatCard label="Admins" value={counts ? counts.admins : "—"} hint="Admin role" />
      </div>

      <form method="get" className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="block text-sm font-medium text-foreground">Search</span>
          <input
            name="q"
            defaultValue={search}
            placeholder="Search by name or email"
            className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <label>
          <span className="block text-sm font-medium text-foreground">Role</span>
          <select
            name="role"
            defaultValue={role}
            className="mt-1.5 h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {roleLinks.map((link) => (
              <option key={link.value || "all"} value={link.value}>
                {link.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="block text-sm font-medium text-foreground">Status</span>
          <select
            name="status"
            defaultValue={status}
            className="mt-1.5 h-11 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {statusLinks.map((link) => (
              <option key={link.value || "any"} value={link.value}>
                {link.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Apply
        </button>
        <Link
          href="/dashboard/admin/users"
          className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          Reset
        </Link>
      </form>

      {error ? (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-6 py-8">
          <h3 className="text-xl font-semibold text-foreground">Users couldn&apos;t be loaded</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          <Link
            href="/dashboard/admin/users"
            className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Retry
          </Link>
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">No users found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {search || role || status ? "Try adjusting your search or filters." : "No registered accounts yet."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Account Status</th>
                  <th className="px-4 py-3 font-medium">Registration Date</th>
                  <th className="px-4 py-3 font-medium">Change Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <UserRow key={user.id} user={user} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {total > 0 && totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <Link
            href={pageHref({ q: search, role, status }, page - 1)}
            className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page <= 1 ? "pointer-events-none opacity-50" : ""}`}
          >
            Previous
          </Link>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages} · {total} users
          </span>
          <Link
            href={pageHref({ q: search, role, status }, page + 1)}
            className={`rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted ${page >= totalPages ? "pointer-events-none opacity-50" : ""}`}
          >
            Next
          </Link>
        </div>
      ) : null}
    </div>
  );
}
