"use client";

import { demoRiskHeatmap } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

const likelihoodLabels = ["Very Low", "Low", "Medium", "High", "Very High"];
const impactLabels = ["Minimal", "Minor", "Moderate", "Major", "Severe"];

function getRiskColor(score: number): string {
  if (score <= 4) return "bg-chart-2/20 border-chart-2/40 text-chart-2";
  if (score <= 9) return "bg-chart-3/20 border-chart-3/40 text-chart-3";
  return "bg-chart-5/20 border-chart-5/40 text-chart-5";
}

export function RiskHeatmap() {
  // Create 5x5 grid
  const grid: ((typeof demoRiskHeatmap)[0] | null)[][] = Array(5)
    .fill(null)
    .map(() => Array(5).fill(null));

  // Place risks in grid
  demoRiskHeatmap.forEach((risk) => {
    const row = 5 - risk.likelihood;
    const col = risk.impact - 1;
    if (row >= 0 && row < 5 && col >= 0 && col < 5) {
      grid[row][col] = risk;
    }
  });

  return (
    <div className="space-y-4">
      {/* Heatmap Grid */}
      <div className="relative">
        {/* Y-axis label */}
        <div className="absolute -left-1 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] text-muted-foreground whitespace-nowrap tracking-wide uppercase">
          Likelihood
        </div>

        <div className="ml-5">
          {/* Grid */}
          <div className="grid grid-cols-5 gap-1">
            {grid.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={cn(
                    "aspect-square rounded border flex items-center justify-center text-xs font-medium",
                    "transition-all duration-150 hover:scale-105 cursor-pointer",
                    cell ? getRiskColor(cell.score) : "bg-secondary/30 border-border/30"
                  )}
                  title={
                    cell
                      ? `${cell.description}\nLikelihood: ${likelihoodLabels[cell.likelihood - 1]}\nImpact: ${impactLabels[cell.impact - 1]}\nScore: ${cell.score}`
                      : `L: ${5 - rowIndex}, I: ${colIndex + 1}`
                  }
                >
                  {cell && cell.score}
                </div>
              ))
            )}
          </div>

          {/* X-axis label */}
          <div className="text-center mt-2 text-[10px] text-muted-foreground tracking-wide uppercase">
            Impact
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 pt-3 border-t border-border">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded bg-chart-2/30 border border-chart-2/50" />
          <span className="text-[10px] text-muted-foreground">Low</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded bg-chart-3/30 border border-chart-3/50" />
          <span className="text-[10px] text-muted-foreground">Medium</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded bg-chart-5/30 border border-chart-5/50" />
          <span className="text-[10px] text-muted-foreground">High</span>
        </div>
      </div>
    </div>
  );
}
