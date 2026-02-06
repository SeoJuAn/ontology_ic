"use client";

import { Bell, Search, Command } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 px-6 flex items-center justify-between border-b border-border bg-background/95">
      <div>
        <h1 className="text-sm font-semibold text-foreground">{title}</h1>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          className="hidden md:flex items-center gap-2 h-8 px-3 text-muted-foreground hover:text-foreground bg-secondary/50 border-border"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="text-xs">Search...</span>
          <kbd className="ml-4 pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            <Command className="w-3 h-3" />K
          </kbd>
        </Button>
        <ThemeToggle />
        <Button variant="ghost" size="icon" className="relative h-8 w-8 text-muted-foreground hover:text-foreground">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-chart-5" />
        </Button>
        <Avatar className="h-7 w-7 cursor-pointer">
          <AvatarFallback className="bg-secondary text-foreground text-xs font-medium">JK</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
