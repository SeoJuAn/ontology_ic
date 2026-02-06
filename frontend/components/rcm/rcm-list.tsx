"use client";

import type { RCM } from "@/lib/ontology-types";
import {
  GlassCard,
  GlassCardHeader,
  GlassCardContent,
  GlassCardTitle,
} from "@/components/platform/glass-card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface RCMListProps {
  rcms: RCM[];
  selectedId?: string;
  onSelect: (rcm: RCM) => void;
}

export function RCMList({ rcms, selectedId, onSelect }: RCMListProps) {
  const [search, setSearch] = useState("");

  const filteredRCMs = rcms.filter(
    (rcm) =>
      rcm.rcmId.toLowerCase().includes(search.toLowerCase()) ||
      rcm.objective.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <GlassCard className="h-[calc(100vh-10rem)]">
      <GlassCardHeader>
        <GlassCardTitle>RCM List</GlassCardTitle>
      </GlassCardHeader>

      <div className="px-4 pb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search RCM..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-8 text-sm bg-secondary/50 border-border"
          />
        </div>
      </div>

      <div className="overflow-y-auto flex-1 max-h-[calc(100%-7rem)]">
        {filteredRCMs.map((rcm) => (
          <button
            key={rcm.id}
            onClick={() => onSelect(rcm)}
            className={cn(
              "w-full flex items-start gap-3 p-3 text-left transition-colors",
              "border-b border-border hover:bg-accent/30",
              selectedId === rcm.id && "bg-accent/50"
            )}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium text-foreground">
                  {rcm.rcmId}
                </span>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[10px] px-1.5 py-0",
                    rcm.status === "Active" && "border-chart-2/50 text-chart-2",
                    rcm.status === "Draft" &&
                      "border-muted-foreground/50 text-muted-foreground",
                    rcm.status === "Under Review" &&
                      "border-chart-3/50 text-chart-3"
                  )}
                >
                  {rcm.status}
                </Badge>
              </div>

              <p className="text-xs text-muted-foreground line-clamp-2">
                {rcm.objective}
              </p>

              <div className="flex items-center gap-1.5 mt-2">
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                  {rcm.frequency}
                </Badge>
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                  {rcm.controlType}
                </Badge>
              </div>
            </div>

            <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
          </button>
        ))}
      </div>
    </GlassCard>
  );
}
