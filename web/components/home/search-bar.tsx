"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

interface SearchBarProps {
  className?: string;
  size?: "default" | "lg";
  placeholder?: string;
}

export function SearchBar({
  className,
  size = "default",
  placeholder = "Search by product name, category, or creator...",
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/explore");
      return;
    }
    router.push(`/explore?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={cn("w-full", className)}
    >
      <label htmlFor={`home-search-${size}`} className="sr-only">
        Search marketplace
      </label>
      <div
        className={cn(
          "group flex w-full items-center gap-3 rounded-xl border border-primary/25 bg-background/85 shadow-[0_0_0_1px_rgba(117,201,232,0.06),0_16px_40px_-24px_rgba(0,0,0,0.9)] backdrop-blur-sm transition-colors focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-ring/40 dark:bg-[#0b211a]/85",
          size === "lg" ? "px-4 py-3.5" : "px-3 py-2.5"
        )}
      >
        <Search
          className={cn(
            "shrink-0 text-muted-foreground transition-colors group-focus-within:text-primary",
            size === "lg" ? "size-5" : "size-4"
          )}
          aria-hidden="true"
        />
        <input
          id={`home-search-${size}`}
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          className={cn(
            "min-w-0 flex-1 bg-transparent text-foreground placeholder:text-muted-foreground/70 outline-none",
            size === "lg" ? "text-sm sm:text-base" : "text-sm"
          )}
          autoComplete="off"
        />
        <button
          type="submit"
          className={cn(
            "shrink-0 rounded-lg bg-primary px-4 font-medium text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-[0_8px_20px_-10px_rgba(197,163,91,0.8)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            size === "lg" ? "py-2 text-sm" : "py-1.5 text-xs"
          )}
        >
          Search
        </button>
      </div>
    </form>
  );
}
