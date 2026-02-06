"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  variant?: "default" | "elevated" | "subtle";
}

export function GlassCard({
  children,
  className,
  hover = false,
  glow = false,
  variant = "default",
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "relative rounded-xl overflow-hidden",
        variant === "default" && "glass-panel",
        variant === "elevated" && "glass-elevated",
        variant === "subtle" && "glass-subtle",
        hover && "glass-interactive cursor-pointer",
        glow && "glow-sm",
        className
      )}
    >
      {/* Top edge highlight - simulates glass refraction */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[rgb(var(--glass-tint)_/_0.15)] to-transparent" />
      {children}
      {/* Bottom edge */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[rgb(var(--glass-tint)_/_0.06)] to-transparent" />
    </div>
  );
}

interface GlassCardHeaderProps {
  children: ReactNode;
  className?: string;
}

export function GlassCardHeader({ children, className }: GlassCardHeaderProps) {
  return (
    <div
      className={cn(
        "px-5 py-4 border-b border-[rgb(var(--glass-tint)_/_0.06)] flex items-center justify-between",
        className
      )}
    >
      {children}
    </div>
  );
}

interface GlassCardContentProps {
  children: ReactNode;
  className?: string;
}

export function GlassCardContent({ children, className }: GlassCardContentProps) {
  return <div className={cn("p-5", className)}>{children}</div>;
}

interface GlassCardTitleProps {
  children: ReactNode;
  className?: string;
}

export function GlassCardTitle({ children, className }: GlassCardTitleProps) {
  return (
    <h3 className={cn("text-sm font-semibold text-foreground tracking-tight", className)}>
      {children}
    </h3>
  );
}
