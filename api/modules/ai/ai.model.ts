export type DoomBotRole = "buyer" | "seller" | "admin";

export interface DoomBotMessage {
  role: "user" | "assistant";
  content: string;
}

export interface DoomBotChatInput {
  messages: DoomBotMessage[];
  role: DoomBotRole;
  userName?: string;
}
