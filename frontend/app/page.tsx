"use client";

import { Sidebar } from "@/components/platform/sidebar";
import { Header } from "@/components/platform/header";
import {
  GlassCard,
  GlassCardHeader,
  GlassCardContent,
  GlassCardTitle,
} from "@/components/platform/glass-card";
import { DigitalRain } from "@/components/platform/digital-rain";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { ControlStatusChart } from "@/components/dashboard/control-status-chart";
import { RiskHeatmap } from "@/components/dashboard/risk-heatmap";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { EvidenceProgress } from "@/components/dashboard/evidence-progress";
import { Activity, TrendingUp, Sparkles } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background relative">
      <DigitalRain />
      <Sidebar />

      <main className="pl-60 relative z-10">
        <Header title="Dashboard" subtitle="Internal Control Overview" />

        <div className="p-6 space-y-6 max-w-[1600px]">
          {/* Welcome Banner */}
          <div className="glass-elevated rounded-2xl p-6 relative overflow-hidden">
            {/* Top-right decorative accent line */}
            <div className="absolute top-0 right-0 w-1/3 h-px bg-gradient-to-l from-primary/40 to-transparent" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg glass-panel border-glow flex items-center justify-center">
                  <Activity className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                    Internal Control Platform
                    <Sparkles className="w-3.5 h-3.5 text-primary opacity-70" />
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    AI-Powered Ontology-based Risk & Control Management
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="px-3 py-1.5 rounded-full glass-panel text-xs font-medium text-success flex items-center gap-1.5">
                  <TrendingUp className="w-3 h-3" />
                  92% Pass Rate
                </div>
                <div className="px-3 py-1.5 rounded-full glass-panel text-xs font-medium text-primary">
                  Q4 2024
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <DashboardStats />

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <GlassCard variant="elevated" className="lg:col-span-2">
              <GlassCardHeader>
                <GlassCardTitle>Control Test Progress</GlassCardTitle>
                <span className="text-xs text-muted-foreground px-2 py-1 rounded-full glass-subtle">
                  Monthly trend
                </span>
              </GlassCardHeader>
              <GlassCardContent>
                <ControlStatusChart />
              </GlassCardContent>
            </GlassCard>

            <GlassCard variant="elevated">
              <GlassCardHeader>
                <GlassCardTitle>Evidence Collection</GlassCardTitle>
                <span className="text-xs text-muted-foreground px-2 py-1 rounded-full glass-subtle">
                  By process
                </span>
              </GlassCardHeader>
              <GlassCardContent>
                <EvidenceProgress />
              </GlassCardContent>
            </GlassCard>
          </div>

          {/* Second Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <GlassCard variant="elevated">
              <GlassCardHeader>
                <GlassCardTitle>Risk Assessment Matrix</GlassCardTitle>
                <span className="text-xs text-muted-foreground px-2 py-1 rounded-full glass-subtle">
                  Likelihood vs Impact
                </span>
              </GlassCardHeader>
              <GlassCardContent>
                <RiskHeatmap />
              </GlassCardContent>
            </GlassCard>

            <GlassCard variant="elevated">
              <GlassCardHeader>
                <GlassCardTitle>Activity Feed</GlassCardTitle>
                <span className="text-xs text-muted-foreground px-2 py-1 rounded-full glass-subtle">
                  Recent updates
                </span>
              </GlassCardHeader>
              <GlassCardContent className="p-0">
                <RecentActivity />
              </GlassCardContent>
            </GlassCard>
          </div>
        </div>
      </main>
    </div>
  );
}
