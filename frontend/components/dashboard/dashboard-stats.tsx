"use client";

import {
  FileStack,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import { cn } from "@/lib/utils";

const stats = [
  {
    label: "Total RCMs",
    value: "24",
    change: "+2",
    trend: "up" as const,
    period: "this month",
    icon: FileStack,
    color: "text-chart-1",
    bg: "bg-chart-1/10",
  },
  {
    label: "High Risks",
    value: "4",
    change: "-1",
    trend: "down" as const,
    period: "vs last quarter",
    icon: AlertTriangle,
    color: "text-chart-5",
    bg: "bg-chart-5/10",
  },
  {
    label: "Tests Passed",
    value: "89%",
    change: "+5%",
    trend: "up" as const,
    period: "vs Q3",
    icon: CheckCircle,
    color: "text-chart-3",
    bg: "bg-chart-3/10",
  },
  {
    label: "Pending Reviews",
    value: "12",
    change: "3",
    trend: "neutral" as const,
    period: "overdue",
    icon: Clock,
    color: "text-chart-4",
    bg: "bg-chart-4/10",
  },
];

export function DashboardStats() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div key={stat.label} className="glass-interactive rounded-xl p-5 group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {stat.label}
            </span>
            <div className={cn("p-2 rounded-lg", stat.bg)}>
              <stat.icon className={cn("w-4 h-4", stat.color)} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground tracking-tight">{stat.value}</span>
            <div
              className={cn(
                "flex items-center gap-1 text-xs font-semibold px-1.5 py-0.5 rounded-full",
                stat.trend === "up" && "text-success bg-success/10",
                stat.trend === "down" && "text-destructive bg-destructive/10",
                stat.trend === "neutral" && "text-muted-foreground bg-muted"
              )}
            >
              {stat.trend === "up" && <TrendingUp className="w-3 h-3" />}
              {stat.trend === "down" && <TrendingDown className="w-3 h-3" />}
              {stat.trend === "neutral" && <Minus className="w-3 h-3" />}
              {stat.change}
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{stat.period}</p>
        </div>
      ))}
    </div>
  );
}
