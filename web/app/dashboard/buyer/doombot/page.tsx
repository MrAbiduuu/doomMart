import { DoomBotChat } from "@/components/doombot/doombot-chat";
import { requireServerRole } from "@/lib/auth-session";

export default async function BuyerDoomBotPage() {
  await requireServerRole(["buyer"], "/dashboard/buyer/doombot");

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart buyer dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">DoomBot</h2>
        <p className="text-sm text-muted-foreground">Your AI assistant for shopping, orders and downloads.</p>
      </header>
      <DoomBotChat
        suggestions={[
          "Recommend a UI kit under $40",
          "How do downloads work after payment?",
          "How can I become a seller?",
        ]}
      />
    </div>
  );
}
