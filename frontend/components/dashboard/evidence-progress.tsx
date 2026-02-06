"use client";

import { demoEvidenceStats } from "@/lib/demo-data";

export function EvidenceProgress() {
  const { total, collected, pending, rejected, collectionRate } =
    demoEvidenceStats;

  return (
    <div className="space-y-6">
      {/* Donut Chart */}
      <div className="relative w-32 h-32 mx-auto">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-secondary"
          />

          {/* Collected segment */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray={`${(collected / total) * 251.2} 251.2`}
            strokeLinecap="round"
            className="text-chart-2"
          />

          {/* Pending segment */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray={`${(pending / total) * 251.2} 251.2`}
            strokeDashoffset={-((collected / total) * 251.2)}
            strokeLinecap="round"
            className="text-chart-3"
          />

          {/* Rejected segment */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray={`${(rejected / total) * 251.2} 251.2`}
            strokeDashoffset={-(((collected + pending) / total) * 251.2)}
            strokeLinecap="round"
            className="text-chart-5"
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold text-foreground tracking-tight">
            {collectionRate.toFixed(0)}%
          </span>
          <span className="text-[10px] text-muted-foreground">Collected</span>
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-chart-2" />
            <span className="text-muted-foreground">Collected</span>
          </div>
          <span className="font-medium text-foreground">{collected}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-chart-3" />
            <span className="text-muted-foreground">Pending</span>
          </div>
          <span className="font-medium text-foreground">{pending}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-chart-5" />
            <span className="text-muted-foreground">Rejected</span>
          </div>
          <span className="font-medium text-foreground">{rejected}</span>
        </div>
      </div>
    </div>
  );
}
