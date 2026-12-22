import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

function Input({ className, type = "text", ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-lg border border-input bg-background/70 px-3 py-2 text-sm text-foreground shadow-[inset_0_1px_0_rgba(117,201,232,0.04)] outline-none transition-[border-color,box-shadow,background-color] selection:bg-primary/30 selection:text-foreground placeholder:text-muted-foreground/65",
        "focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-ring/35",
        "aria-invalid:border-destructive/70 aria-invalid:ring-3 aria-invalid:ring-destructive/20",
        "disabled:pointer-events-none disabled:opacity-50",
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        className
      )}
      {...props}
    />
  );
}

export { Input };
