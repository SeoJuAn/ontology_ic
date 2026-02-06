"use client";

import { demoControlTestStatus } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function ControlStatusChart() {
  return (
    <div className="space-y-4">
      {demoControlTestStatus.map((item) => {
        const progress = (item.completedSamples / item.totalSamples) * 100;

        return (
          <div key={item.rcmId} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground">
                  {item.rcmName}
                </span>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[10px] font-medium px-1.5 py-0",
                    item.status === "On Track" &&
                      "border-chart-2/50 text-chart-2 bg-chart-2/10",
                    item.status === "At Risk" &&
                      "border-chart-3/50 text-chart-3 bg-chart-3/10",
                    item.status === "Overdue" &&
                      "border-chart-5/50 text-chart-5 bg-chart-5/10"
                  )}
                >
                  {item.status}
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground">
                <span className="text-foreground font-medium">
                  {item.completedSamples}
                </span>
                /{item.totalSamples}
              </div>
            </div>

            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  item.passRate >= 90
                    ? "bg-chart-2"
                    : item.passRate >= 70
                      ? "bg-chart-3"
                      : "bg-chart-5"
                )}
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Pass Rate: {item.passRate}%</span>
              <span>{Math.round(progress)}% complete</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
