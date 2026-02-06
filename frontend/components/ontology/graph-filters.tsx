"use client";

import type { NodeType } from "@/lib/ontology-types";
import { nodeColors } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import { Filter } from "lucide-react";

interface GraphFiltersProps {
  activeFilters: NodeType[];
  onFilterChange: (filters: NodeType[]) => void;
}

// Node types that exist in Neo4j graph (RCM is stored as Control type)
const nodeTypes: NodeType[] = [
  "Process",
  "Risk",
  "Control",
  "Pattern",
  "CheckPoint",
  "EvidenceType",
];

export function GraphFilters({
  activeFilters,
  onFilterChange,
}: GraphFiltersProps) {
  const toggleFilter = (type: NodeType) => {
    if (activeFilters.includes(type)) {
      onFilterChange(activeFilters.filter((t) => t !== type));
    } else {
      onFilterChange([...activeFilters, type]);
    }
  };

  return (
    <div className="glass-elevated rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 rounded-lg bg-white/5">
          <Filter className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
        <span className="text-xs font-semibold text-foreground uppercase tracking-wider">
          Filter
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {nodeTypes.map((type) => {
          const isActive = activeFilters.includes(type);
          const color = nodeColors[type];

          return (
            <button
              key={type}
              onClick={() => toggleFilter(type)}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium",
                "border transition-all duration-200",
                isActive
                  ? "border-white/20 text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-white/5"
              )}
              style={isActive ? {
                backgroundColor: `${color}15`,
                borderColor: `${color}40`,
              } : undefined}
            >
              <div
                className="w-2 h-2 rounded-full transition-all duration-200"
                style={{ 
                  backgroundColor: color,
                  boxShadow: isActive ? `0 0 8px ${color}60` : 'none',
                  opacity: isActive ? 1 : 0.4,
                }}
              />
              {type}
            </button>
          );
        })}
      </div>
    </div>
  );
}
