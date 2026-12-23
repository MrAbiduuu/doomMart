"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type BuyerProfileFormProps = {
  name: string;
  email: string;
  phone: string;
  bio: string;
};

const inputClass = "mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";
const labelClass = "block text-sm font-medium text-foreground";

export function BuyerProfileForm({ name: initialName, email, phone: initialPhone, bio: initialBio }: BuyerProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [bio, setBio] = useState(initialBio);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    const toastId = toast.loading("Saving profile...");
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, bio }),
      });
      const payload = (await response.json()) as { message?: string };
      if (!response.ok) throw new Error(payload.message || "Profile update failed.");
      const msg = payload.message || "Profile updated successfully.";
      setMessage({ kind: "success", text: msg });
      toast.success(msg, { id: toastId });
      router.refresh();
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Profile update failed.";
      setMessage({ kind: "error", text: msg });
      toast.error(msg, { id: toastId });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={saveProfile} className="max-w-2xl space-y-6">
      <label className={labelClass}>
        Email
        <input type="email" value={email} readOnly aria-readonly="true" className={`${inputClass} cursor-not-allowed bg-muted/40 text-muted-foreground`} />
      </label>
      <label className={labelClass}>
        Name
        <input name="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={120} autoComplete="name" className={inputClass} />
      </label>
      <label className={labelClass}>
        Phone
        <input name="phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={40} autoComplete="tel" className={inputClass} />
      </label>
      <label className={labelClass}>
        Bio
        <textarea name="bio" value={bio} onChange={(event) => setBio(event.target.value)} maxLength={500} rows={5} className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
          {pending ? "Saving…" : "Save Changes"}
        </button>
        {message ? <p role="status" className={`text-sm ${message.kind === "error" ? "text-destructive" : "text-muted-foreground"}`}>{message.text}</p> : null}
      </div>
    </form>
  );
}
