"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      position="bottom-right"
      closeButton
      duration={500}
      toastOptions={{
        classNames: {
          toast: "border-border bg-popover text-popover-foreground shadow-lg",
          title: "text-foreground",
          description: "text-muted-foreground",
          closeButton: "border-border bg-background text-foreground hover:bg-muted",
          success: "border-emerald-500/30",
          error: "border-destructive/30",
          warning: "border-amber-500/30",
          info: "border-[#75c9e8]/30",
        },
      }}
      {...props}
    />
  );
}
