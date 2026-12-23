import { DoomBotChat } from "@/components/doombot/doombot-chat";
import { requireServerRole } from "@/lib/auth-session";

export default async function SellerDoomBotPage() {
  await requireServerRole(["seller"], "/dashboard/seller/doombot");

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">DoomMart seller dashboard</p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground">DoomBot</h2>
        <p className="text-sm text-muted-foreground">Your AI assistant for listings, pricing and sales.</p>
      </header>
      <DoomBotChat
        suggestions={[
          "Write a catchy title for my Figma template",
          "How should I price my icon pack?",
          "Tips to earn more 5-star reviews",
        ]}
      />
    </div>
  );
}
