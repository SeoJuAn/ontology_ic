"use client";

import { useState, useMemo } from "react";
import type { RCM, GraphNode, GraphEdge } from "@/lib/ontology-types";
import {
  GlassCard,
  GlassCardHeader,
  GlassCardContent,
  GlassCardTitle,
} from "@/components/platform/glass-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Edit,
  Trash2,
  Calendar,
  User,
  Settings,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  Network,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  demoSamples,
  demoEvidences,
  demoControls,
  demoRisks,
  demoProcesses,
  nodeColors,
} from "@/lib/demo-data";

interface RCMDetailProps {
  rcm: RCM;
}

// Mini graph for single RCM
function RCMGraphPreview({ rcm }: { rcm: RCM }) {
  const relatedControl = demoControls.find((c) => c.rcmId === rcm.id);
  const relatedRisk = demoRisks.find((r) => r.id === rcm.riskId);
  const relatedProcess = demoProcesses.find((p) => p.id === rcm.processId);
  const relatedSamples = demoSamples.filter((s) => s.rcmId === rcm.id);
  const relatedEvidences = demoEvidences.filter((e) =>
    relatedSamples.some((s) => s.id === e.sampleId)
  );

  const nodes = [
    relatedProcess && {
      id: relatedProcess.id,
      label: relatedProcess.name,
      type: "Process",
      x: 150,
      y: 40,
    },
    relatedRisk && {
      id: relatedRisk.id,
      label: relatedRisk.description.slice(0, 25) + "...",
      type: "Risk",
      x: 150,
      y: 100,
    },
    {
      id: rcm.id,
      label: rcm.rcmId,
      type: "RCM",
      x: 150,
      y: 160,
    },
    relatedControl && {
      id: relatedControl.id,
      label: relatedControl.description.slice(0, 25) + "...",
      type: "Control",
      x: 80,
      y: 220,
    },
    ...relatedSamples.map((s, i) => ({
      id: s.id,
      label: s.period,
      type: "Sample",
      x: 220 + i * 50,
      y: 220,
    })),
  ].filter(Boolean);

  const edges = [
    relatedProcess && relatedRisk && { from: relatedProcess.id, to: relatedRisk.id },
    relatedRisk && { from: relatedRisk.id, to: rcm.id },
    relatedControl && { from: rcm.id, to: relatedControl.id },
    ...relatedSamples.map((s) => ({ from: rcm.id, to: s.id })),
  ].filter(Boolean);

  return (
    <div className="relative w-full h-[280px] rounded-lg bg-background/30 border border-border overflow-hidden">
      {/* Grid */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(to right, var(--border) 1px, transparent 1px),
            linear-gradient(to bottom, var(--border) 1px, transparent 1px)
          `,
          backgroundSize: "20px 20px",
        }}
      />

      <svg width="100%" height="100%" viewBox="0 0 300 280">
        <defs>
          <marker
            id="rcm-arrow"
            markerWidth="6"
            markerHeight="4"
            refX="5"
            refY="2"
            orient="auto"
          >
            <polygon points="0 0, 6 2, 0 4" fill="var(--primary)" opacity="0.5" />
          </marker>
        </defs>

        {/* Edges */}
        {edges.map((edge: any, i) => {
          const fromNode = nodes.find((n: any) => n?.id === edge.from);
          const toNode = nodes.find((n: any) => n?.id === edge.to);
          if (!fromNode || !toNode) return null;

          return (
            <line
              key={i}
              x1={fromNode.x}
              y1={fromNode.y + 12}
              x2={toNode.x}
              y2={toNode.y - 12}
              stroke="var(--primary)"
              strokeWidth="1.5"
              strokeOpacity="0.4"
              markerEnd="url(#rcm-arrow)"
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((node: any) => {
          if (!node) return null;
          const color = nodeColors[node.type] || "#888";

          return (
            <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
              <circle
                r="14"
                fill={`${color}20`}
                stroke={node.type === "RCM" ? color : `${color}80`}
                strokeWidth={node.type === "RCM" ? 3 : 2}
              />
              {node.type === "RCM" && (
                <circle r="18" fill="none" stroke={color} strokeWidth="1" strokeOpacity="0.3" />
              )}
              <text
                y="1"
                textAnchor="middle"
                dominantBaseline="middle"
                fill={color}
                fontSize="9"
                fontWeight="600"
              >
                {node.type[0]}
              </text>
              <text
                y="26"
                textAnchor="middle"
                fill="var(--foreground)"
                fontSize="7"
                opacity="0.8"
              >
                {node.label.length > 18 ? node.label.slice(0, 18) + "..." : node.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Link to full ontology */}
      <a
        href="/ontology"
        className="absolute bottom-2 right-2 flex items-center gap-1 text-xs text-primary hover:underline"
      >
        View in Ontology
        <ExternalLink className="w-3 h-3" />
      </a>
    </div>
  );
}

export function RCMDetail({ rcm }: RCMDetailProps) {
  const relatedSamples = demoSamples.filter((s) => s.rcmId === rcm.id);
  const relatedControl = demoControls.find((c) => c.rcmId === rcm.id);
  const relatedRisk = demoRisks.find((r) => r.id === rcm.riskId);

  return (
    <GlassCard className="h-[calc(100vh-10rem)]">
      <GlassCardHeader>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{rcm.rcmId}</span>
          <Badge
            variant="outline"
            className={cn(
              "text-[10px]",
              rcm.status === "Active" && "border-success/50 text-success",
              rcm.status === "Draft" && "border-muted-foreground/50 text-muted-foreground",
              rcm.status === "Under Review" && "border-warning/50 text-warning"
            )}
          >
            {rcm.status}
          </Badge>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <Edit className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive">
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </GlassCardHeader>

      <GlassCardContent className="space-y-4 overflow-y-auto max-h-[calc(100%-4rem)]">
        {/* Objective */}
        <div>
          <h3 className="text-sm font-medium mb-1">Control Objective</h3>
          <p className="text-sm text-muted-foreground">{rcm.objective}</p>
        </div>

        {/* Key Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <InfoCard icon={Calendar} label="Frequency" value={rcm.frequency} />
          <InfoCard icon={Settings} label="Type" value={rcm.controlType} />
          <InfoCard icon={Network} label="Automation" value={rcm.automationLevel} />
          <InfoCard icon={User} label="Assigned" value={rcm.assignedTo.replace("person-", "User ")} />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="graph" className="w-full">
          <TabsList className="w-full justify-start bg-secondary/50 h-8">
            <TabsTrigger value="graph" className="text-xs gap-1">
              <Network className="w-3 h-3" />
              Graph
            </TabsTrigger>
            <TabsTrigger value="risk" className="text-xs">
              Risk
            </TabsTrigger>
            <TabsTrigger value="control" className="text-xs">
              Control
            </TabsTrigger>
            <TabsTrigger value="samples" className="text-xs">
              Samples
            </TabsTrigger>
          </TabsList>

          <TabsContent value="graph" className="mt-3">
            <RCMGraphPreview rcm={rcm} />
          </TabsContent>

          <TabsContent value="risk" className="mt-3">
            {relatedRisk ? (
              <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                      <Badge variant="outline" className="border-destructive/50 text-destructive text-[10px]">
                        {relatedRisk.category}
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        L: {relatedRisk.likelihood}
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        I: {relatedRisk.impact}
                      </Badge>
                    </div>
                    <p className="text-sm">{relatedRisk.description}</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No related risk found</p>
            )}
          </TabsContent>

          <TabsContent value="control" className="mt-3">
            {relatedControl ? (
              <div className="p-3 rounded-lg bg-success/5 border border-success/20">
                <div className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Badge variant="outline" className="border-success/50 text-success text-[10px]">
                        {relatedControl.nature}
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        {relatedControl.automationLevel}
                      </Badge>
                    </div>
                    <p className="text-sm">{relatedControl.description}</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No control defined</p>
            )}
          </TabsContent>

          <TabsContent value="samples" className="mt-3 space-y-2">
            {relatedSamples.length > 0 ? (
              relatedSamples.map((sample) => {
                const relatedEvidence = demoEvidences.filter((e) => e.sampleId === sample.id);

                return (
                  <div key={sample.id} className="p-3 rounded-lg bg-secondary/50 border border-border">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{sample.period}</span>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px]",
                            sample.status === "Completed" && "border-success/50 text-success",
                            sample.status === "In Progress" && "border-warning/50 text-warning",
                            sample.status === "Pending" && "border-muted-foreground/50 text-muted-foreground"
                          )}
                        >
                          {sample.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {sample.dueDate}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-muted-foreground">Size:</span>{" "}
                        <span>{sample.sampleSize}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Method:</span>{" "}
                        <span>{sample.selectionMethod}</span>
                      </div>
                    </div>

                    {relatedEvidence.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-border/50">
                        <p className="text-[10px] text-muted-foreground mb-1.5">
                          Evidence ({relatedEvidence.length})
                        </p>
                        <div className="space-y-1">
                          {relatedEvidence.map((evidence) => (
                            <div key={evidence.id} className="flex items-center gap-2 text-xs">
                              <FileText className="w-3 h-3 text-muted-foreground" />
                              <span className="truncate flex-1">{evidence.fileName}</span>
                              <Badge
                                variant="outline"
                                className={cn(
                                  "text-[9px] px-1 py-0",
                                  evidence.status === "Approved" && "border-success/50 text-success",
                                  evidence.status === "Pending Review" && "border-warning/50 text-warning"
                                )}
                              >
                                {evidence.status}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-muted-foreground">No samples defined</p>
            )}
          </TabsContent>
        </Tabs>
      </GlassCardContent>
    </GlassCard>
  );
}

function InfoCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Calendar;
  label: string;
  value: string;
}) {
  return (
    <div className="p-2 rounded-lg bg-secondary/50">
      <div className="flex items-center gap-1.5 mb-0.5">
        <Icon className="w-3 h-3 text-muted-foreground" />
        <p className="text-[10px] text-muted-foreground">{label}</p>
      </div>
      <p className="text-xs font-medium truncate">{value}</p>
    </div>
  );
}
