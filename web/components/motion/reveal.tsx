"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ElementType, ReactNode } from "react";

import { cn } from "@/lib/utils";

type RevealProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  blur?: boolean;
  once?: boolean;
  style?: CSSProperties;
};

export function Reveal({
  as: Tag = "div",
  children,
  className,
  delay = 0,
  y = 24,
  blur = false,
  once = true,
  style,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setVisible(false);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  const Comp = Tag as "div";

  return (
    <Comp
      ref={ref as never}
      className={cn("dm-reveal", visible && "dm-reveal-visible", className)}
      style={{
        ["--dm-reveal-delay" as string]: `${delay}ms`,
        ["--dm-reveal-y" as string]: `${y}px`,
        ["--dm-reveal-blur" as string]: blur ? "6px" : "0px",
        ...style,
      }}
    >
      {children}
    </Comp>
  );
}
