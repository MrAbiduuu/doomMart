import { DoomBotChat } from "@/components/doombot/doombot-chat";
import { requireServerRole } from "@/lib/auth-session";

export default async function AdminDoomBotPage() {
  await requireServerRole(["admin"], "/dashboard/admin/doombot");

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart admin dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">DoomBot</h2>
        <p className="text-sm text-muted-foreground">Your AI assistant for moderation and marketplace operations.</p>
      </header>
      <DoomBotChat
        suggestions={[
          "What should I check before approving a seller request?",
          "How do I spot a suspicious payment?",
          "What can I manage from the admin dashboard?",
        ]}
      />
    </div>
  );
}
