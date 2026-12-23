"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { APP_ROLES, type AppRole } from "@/lib/rbac";

const selectClass =
  "h-9 rounded-lg border border-input bg-background px-2 text-xs text-foreground capitalize outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-50";

const buttonClass =
  "rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-50";

export function UserRoleActions({ userId, role, blocked }: { userId: string; role: AppRole; blocked: boolean }) {
  const router = useRouter();
  const [selected, setSelected] = useState<AppRole>(role);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusFailed, setStatusFailed] = useState(false);

  const dirty = selected !== role;

  async function toggleBlocked() {
    setStatusBusy(true);
    setStatusMessage(null);
    setStatusFailed(false);
    try {
      const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/status`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ blocked: !blocked }),
      });
      const payload = (await response.json().catch(() => null)) as { message?: string } | null;
      if (!response.ok) {
        setStatusFailed(true);
        setStatusMessage(payload?.message || "Could not update the account status.");
        return;
      }
      setStatusMessage(payload?.message || "Account status updated.");
      router.refresh();
    } catch {
      setStatusFailed(true);
      setStatusMessage("Could not update the account status.");
    } finally {
      setStatusBusy(false);
    }
  }

  async function save() {
    setBusy(true);
    setMessage(null);
    setFailed(false);
    try {
      const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role: selected }),
      });
      const payload = (await response.json().catch(() => null)) as { message?: string } | null;
      if (!response.ok) {
        setFailed(true);
        setMessage(payload?.message || "Could not update the role.");
        return;
      }
      setMessage(payload?.message || "Role updated.");
      router.refresh();
    } catch {
      setFailed(true);
      setMessage("Could not update the role.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-w-[190px] flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <select
          value={selected}
          onChange={(event) => {
            setSelected(event.target.value as AppRole);
            setMessage(null);
          }}
          disabled={busy}
          aria-label="User role"
          className={selectClass}
        >
          {APP_ROLES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={busy || !dirty}
          onClick={() => void save()}
          className={buttonClass}
        >
          {busy ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          disabled={statusBusy}
          onClick={() => void toggleBlocked()}
          className={
            blocked
              ? "rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-wait disabled:opacity-50"
              : "rounded-lg border border-destructive/30 bg-destructive/10 px-2.5 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/20 disabled:cursor-wait disabled:opacity-50"
          }
        >
          {statusBusy ? "Saving…" : blocked ? "Unblock" : "Block"}
        </button>
      </div>
      {message ? (
        <p className={`text-xs ${failed ? "text-destructive" : "text-muted-foreground"}`}>{message}</p>
      ) : null}
      {statusMessage ? (
        <p className={`text-xs ${statusFailed ? "text-destructive" : "text-muted-foreground"}`}>{statusMessage}</p>
      ) : null}
    </div>
  );
}
