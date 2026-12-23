"use client";

import type { FormEvent } from "react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Send } from "lucide-react";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

function Bubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser ? (
        <Image
          src="/doombot.png"
          alt="DoomBot"
          width={32}
          height={32}
          className="mt-1 size-8 shrink-0 rounded-full border border-primary/25"
        />
      ) : null}
      <div
        className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-6 sm:max-w-[75%] ${
          isUser
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md bg-secondary text-secondary-foreground"
        }`}
      >
        {message.content}
      </div>
    </div>
  );
}

export function DoomBotChat({ suggestions }: { suggestions: string[] }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const log = logRef.current;
    if (log) {
      log.scrollTop = log.scrollHeight;
    }
  }, [messages, busy, error]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) {
      return;
    }

    const next: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setError(null);
    setBusy(true);

    try {
      const response = await fetch("/api/doombot", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { reply?: string; message?: string }
        | null;
      if (!response.ok || !payload?.reply) {
        throw new Error(payload?.message || "DoomBot could not answer right now. Please try again.");
      }
      setMessages([...next, { role: "assistant", content: payload.reply }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "DoomBot could not answer right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(input);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-center gap-3 border-b border-border bg-secondary/40 px-5 py-4">
        <Image
          src="/doombot.png"
          alt="DoomBot"
          width={44}
          height={44}
          className="size-11 rounded-full border border-primary/25"
        />
        <div>
          <p className="font-semibold text-foreground">DoomBot</p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={`size-1.5 rounded-full ${busy ? "bg-amber-500" : "bg-emerald-500"}`} aria-hidden="true" />
            {busy ? "Thinking..." : "AI assistant · online"}
          </p>
        </div>
      </div>

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label="DoomBot conversation"
        className="h-[24rem] space-y-4 overflow-y-auto px-5 py-4 sm:h-[28rem]"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Image
              src="/doombot.png"
              alt=""
              width={96}
              height={96}
              className="size-24 rounded-full border border-primary/20"
            />
            <p className="mt-4 font-semibold text-foreground">Chat with DoomBot</p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Ask anything about DoomMart - products, payments, downloads, selling or your dashboard.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void send(suggestion)}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message, index) => <Bubble key={index} message={message} />)
        )}
        {busy ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            DoomBot is thinking...
          </p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="border-t border-destructive/20 bg-destructive/5 px-5 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <form onSubmit={onSubmit} className="flex items-end gap-3 border-t border-border px-5 py-4">
        <label className="flex-1">
          <span className="sr-only">Message DoomBot</span>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void send(input);
              }
            }}
            rows={1}
            maxLength={4000}
            placeholder="Ask DoomBot anything..."
            className="max-h-40 min-h-11 w-full resize-none rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="Send message"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="size-4" aria-hidden="true" />
          )}
        </button>
      </form>
    </div>
  );
}
