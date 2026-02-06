"use client";

import { nodeColors } from "@/lib/demo-data";
import type { NodeType } from "@/lib/ontology-types";
import { Layers } from "lucide-react";

// Legend items matching actual Neo4j node types
const nodeDescriptions: Partial<Record<NodeType, string>> = {
  Process: "Business process",
  Risk: "Identified risk",
  Control: "Control activity (RCM)",
  Pattern: "Control pattern",
  CheckPoint: "Verification point",
  EvidenceType: "Required evidence",
};

export function GraphLegend() {
  return (
    <div className="glass-elevated rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 rounded-lg bg-white/5">
          <Layers className="w-3.5 h-3.5 text-muted-foreground" />
        </div>
        <span className="text-xs font-semibold text-foreground uppercase tracking-wider">
          Legend
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-2">
        {Object.entries(nodeDescriptions).map(([type, description]) => (
          <div key={type} className="flex items-center gap-2 group">
            <div
              className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-all duration-200 group-hover:scale-125"
              style={{ 
                backgroundColor: nodeColors[type],
                boxShadow: `0 0 6px ${nodeColors[type]}40`,
              }}
            />
            <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
              {type}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
