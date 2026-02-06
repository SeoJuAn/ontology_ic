"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  Loader2,
  Check,
  ArrowRight,
  Network,
  Eye,
  Save,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { rcmAPI } from "@/lib/api";

interface RCMStructureModalProps {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

interface StructuredResult {
  matchedPattern?: {
    id: string;
    name: string;
    confidence: number;
    reasoning: string;
  };
  extractedParameters?: Record<string, unknown>;
  process: { name: string; department: string };
  risk: {
    description: string;
    category: string;
    likelihood: string;
    impact: string;
  };
  control: { 
    description: string; 
    nature: string; 
    frequency?: string;
    automationLevel: string;
  };
  checkpoints?: Array<{
    method: string;
    description: string;
    passCriteria: string;
  }>;
  requiredEvidence?: Array<{
    type: string;
    description: string;
  }>;
  overallConfidence: number;
  previewGraph?: {
    nodes: Array<{ id: string; type: string; label: string }>;
    edges: Array<{ source: string; target: string; type: string }>;
  };
}

// Node color mapping
const NODE_COLORS: Record<string, string> = {
  Process: "#6366f1",
  Risk: "#f43f5e",
  Control: "#10b981",
  Pattern: "#8b5cf6",
  CheckPoint: "#06b6d4",
  EvidenceType: "#f59e0b",
};

// Mini graph preview component using previewGraph from API
function OntologyPreview({ result }: { result: StructuredResult }) {
  const previewGraph = result.previewGraph;
  
  if (!previewGraph) {
    // Fallback: build nodes from result data
    return <OntologyPreviewFallback result={result} />;
  }

  const nodes = previewGraph.nodes.map((n) => ({
    ...n,
    color: NODE_COLORS[n.type] || "#888",
  }));

  // Calculate positions in a tree layout
  const positions: Record<string, { x: number; y: number }> = {};
  const typeOrder = ["Process", "Risk", "Control", "Pattern", "CheckPoint", "EvidenceType"];
  const nodesByType: Record<string, typeof nodes> = {};
  
  nodes.forEach((n) => {
    if (!nodesByType[n.type]) nodesByType[n.type] = [];
    nodesByType[n.type].push(n);
  });

  let yOffset = 30;
  typeOrder.forEach((type) => {
    const typeNodes = nodesByType[type] || [];
    const startX = 200 - (typeNodes.length - 1) * 45;
    typeNodes.forEach((n, i) => {
      positions[n.id] = { x: startX + i * 90, y: yOffset };
    });
    if (typeNodes.length > 0) yOffset += 60;
  });

  const edges = previewGraph.edges.map((e, i) => ({
    ...e,
    id: `edge-${i}`,
  }));

  return (
    <div className="relative w-full h-[320px] rounded-lg bg-background/50 border border-border overflow-hidden">
      {/* Grid background */}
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

      <svg width="100%" height="100%" viewBox="0 0 400 320">
        <defs>
          <marker
            id="preview-arrow"
            markerWidth="6"
            markerHeight="4"
            refX="5"
            refY="2"
            orient="auto"
          >
            <polygon points="0 0, 6 2, 0 4" fill="var(--primary)" opacity="0.5" />
          </marker>
          {nodes.map((node) => (
            <filter key={node.id} id={`glow-preview-${node.id}`}>
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feFlood floodColor={node.color} floodOpacity="0.5" />
              <feComposite in2="blur" operator="in" />
              <feMerge>
                <feMergeNode />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          ))}
        </defs>

        {/* Edges */}
        {edges.map((edge, i) => {
          const from = positions[edge.from];
          const to = positions[edge.to];
          if (!from || !to) return null;

          return (
            <line
              key={i}
              x1={from.x}
              y1={from.y + 15}
              x2={to.x}
              y2={to.y - 15}
              stroke="var(--primary)"
              strokeWidth="1.5"
              strokeOpacity="0.4"
              markerEnd="url(#preview-arrow)"
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const pos = positions[node.id];
          if (!pos) return null;

          return (
            <g key={node.id} transform={`translate(${pos.x}, ${pos.y})`}>
              <circle
                r="18"
                fill={`${node.color}20`}
                stroke={node.color}
                strokeWidth="2"
                filter={`url(#glow-preview-${node.id})`}
              />
              <circle r="12" fill={`${node.color}30`} />
              <text
                y="1"
                textAnchor="middle"
                dominantBaseline="middle"
                fill={node.color}
                fontSize="10"
                fontWeight="600"
              >
                {node.type[0]}
              </text>
              <text
                y="30"
                textAnchor="middle"
                fill="var(--foreground)"
                fontSize="8"
                opacity="0.8"
              >
                {node.label.length > 20 ? node.label.slice(0, 20) + "..." : node.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="absolute bottom-2 left-2 flex flex-wrap gap-2">
        {Object.entries(NODE_COLORS).map(([type, color]) => (
          <div key={type} className="flex items-center gap-1">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="text-[10px] text-muted-foreground">{type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Fallback preview when no previewGraph is provided
function OntologyPreviewFallback({ result }: { result: StructuredResult }) {
  const nodes = [
    { id: "process", label: result.process.name, type: "Process", color: NODE_COLORS.Process },
    { id: "risk", label: result.risk.description.slice(0, 30) + "...", type: "Risk", color: NODE_COLORS.Risk },
    { id: "control", label: result.control.description.slice(0, 30) + "...", type: "Control", color: NODE_COLORS.Control },
  ];

  if (result.matchedPattern) {
    nodes.push({ id: "pattern", label: result.matchedPattern.name, type: "Pattern", color: NODE_COLORS.Pattern });
  }

  result.checkpoints?.slice(0, 2).forEach((cp, i) => {
    nodes.push({
      id: `checkpoint-${i}`,
      label: cp.description.slice(0, 20) + "...",
      type: "CheckPoint",
      color: NODE_COLORS.CheckPoint,
    });
  });

  result.requiredEvidence?.slice(0, 2).forEach((ev, i) => {
    nodes.push({
      id: `evidence-${i}`,
      label: ev.type,
      type: "EvidenceType",
      color: NODE_COLORS.EvidenceType,
    });
  });

  const positions: Record<string, { x: number; y: number }> = {
    process: { x: 200, y: 30 },
    risk: { x: 200, y: 90 },
    control: { x: 200, y: 150 },
    pattern: { x: 100, y: 210 },
    "checkpoint-0": { x: 200, y: 210 },
    "checkpoint-1": { x: 280, y: 210 },
    "evidence-0": { x: 140, y: 270 },
    "evidence-1": { x: 260, y: 270 },
  };

  const edges = [
    { from: "process", to: "risk" },
    { from: "risk", to: "control" },
  ];

  if (result.matchedPattern) edges.push({ from: "control", to: "pattern" });
  if (result.checkpoints?.length) edges.push({ from: "control", to: "checkpoint-0" });
  if (result.checkpoints?.length && result.checkpoints.length > 1) edges.push({ from: "control", to: "checkpoint-1" });
  if (result.requiredEvidence?.length) edges.push({ from: "control", to: "evidence-0" });
  if (result.requiredEvidence?.length && result.requiredEvidence.length > 1) edges.push({ from: "control", to: "evidence-1" });

  return (
    <div className="relative w-full h-[320px] rounded-lg bg-background/50 border border-border overflow-hidden">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)`,
          backgroundSize: "20px 20px",
        }}
      />
      <svg width="100%" height="100%" viewBox="0 0 400 320">
        <defs>
          <marker id="fallback-arrow" markerWidth="6" markerHeight="4" refX="5" refY="2" orient="auto">
            <polygon points="0 0, 6 2, 0 4" fill="var(--primary)" opacity="0.5" />
          </marker>
        </defs>
        {edges.map((edge, i) => {
          const from = positions[edge.from];
          const to = positions[edge.to];
          if (!from || !to) return null;
          return (
            <line key={i} x1={from.x} y1={from.y + 15} x2={to.x} y2={to.y - 15}
              stroke="var(--primary)" strokeWidth="1.5" strokeOpacity="0.4" markerEnd="url(#fallback-arrow)" />
          );
        })}
        {nodes.map((node) => {
          const pos = positions[node.id];
          if (!pos) return null;
          return (
            <g key={node.id} transform={`translate(${pos.x}, ${pos.y})`}>
              <circle r="18" fill={`${node.color}20`} stroke={node.color} strokeWidth="2" />
              <circle r="12" fill={`${node.color}30`} />
              <text y="1" textAnchor="middle" dominantBaseline="middle" fill={node.color} fontSize="10" fontWeight="600">
                {node.type[0]}
              </text>
              <text y="30" textAnchor="middle" fill="var(--foreground)" fontSize="8" opacity="0.8">
                {node.label.length > 20 ? node.label.slice(0, 20) + "..." : node.label}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="absolute bottom-2 left-2 flex flex-wrap gap-2">
        {Object.entries(NODE_COLORS).map(([type, color]) => (
          <div key={type} className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-[10px] text-muted-foreground">{type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RCMStructureModal({ open, onClose, onSaved }: RCMStructureModalProps) {
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [result, setResult] = useState<StructuredResult | null>(null);
  const [step, setStep] = useState<"input" | "preview" | "saved">("input");
  const [error, setError] = useState<string | null>(null);

  const handleStructure = async () => {
    if (!input.trim()) return;

    setIsProcessing(true);
    setError(null);

    try {
      // Call backend API to structure RCM
      const response = await rcmAPI.structure(input.trim());
      setResult(response as StructuredResult);
      setStep("preview");
    } catch (err) {
      console.error("Structure failed:", err);
      setError(err instanceof Error ? err.message : "Failed to structure RCM. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setInput("");
    setResult(null);
    setStep("input");
    setError(null);
  };

  const handleSave = async () => {
    if (!result) return;
    
    setIsSaving(true);
    setError(null);

    try {
      // Call backend API to save structured RCM to graph
      await rcmAPI.save(result);
      setStep("saved");
      
      // Notify parent component
      onSaved?.();
      
      setTimeout(() => {
        onClose();
        handleReset();
      }, 1500);
    } catch (err) {
      console.error("Save failed:", err);
      setError(err instanceof Error ? err.message : "Failed to save RCM. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl glass-elevated border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI RCM Structuring
            {step === "preview" && (
              <Badge variant="outline" className="ml-2 text-primary border-primary/30">
                Preview Mode
              </Badge>
            )}
            {step === "saved" && (
              <Badge className="ml-2 bg-success/20 text-success border-0">
                Saved to Ontology
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Step indicator */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className={cn(step === "input" && "text-primary font-medium")}>
              1. Input
            </span>
            <ArrowRight className="w-3 h-3" />
            <span className={cn(step === "preview" && "text-primary font-medium")}>
              2. Preview Graph
            </span>
            <ArrowRight className="w-3 h-3" />
            <span className={cn(step === "saved" && "text-success font-medium")}>
              3. Confirm & Save
            </span>
          </div>

          {/* Input Section */}
          {step === "input" && (
            <>
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Describe your control in natural language
                </label>
                <Textarea
                  placeholder="예: 매출채권 회수 프로세스에서 60일 초과 미수금에 대해 주간으로 담당자가 검토하고 후속조치를 수행하는 통제를 운영한다"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="min-h-[120px] bg-secondary/50 border-border"
                  disabled={isProcessing}
                />
              </div>

              <Button
                onClick={handleStructure}
                disabled={!input.trim() || isProcessing}
                className="w-full gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    LLM Processing...
                  </>
                ) : (
                  <>
                    <Network className="w-4 h-4" />
                    Generate Ontology Structure
                  </>
                )}
              </Button>
            </>
          )}

          {/* Preview Section */}
          {step === "preview" && result && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Left: Structured Data */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">Extracted Entities</h3>
                  <Badge className="bg-success/20 text-success border-0">
                    {(result.overallConfidence * 100).toFixed(0)}% confidence
                  </Badge>
                </div>

                <div className="space-y-2 max-h-[280px] overflow-y-auto pr-2">
                  {result.matchedPattern && (
                    <EntityCard
                      type="Pattern"
                      color="#8b5cf6"
                      data={[
                        { label: "Matched", value: result.matchedPattern.name },
                        { label: "Confidence", value: `${(result.matchedPattern.confidence * 100).toFixed(0)}%` },
                      ]}
                    />
                  )}
                  <EntityCard
                    type="Process"
                    color="#6366f1"
                    data={[
                      { label: "Name", value: result.process.name },
                      { label: "Department", value: result.process.department },
                    ]}
                  />
                  <EntityCard
                    type="Risk"
                    color="#f43f5e"
                    data={[
                      { label: "Description", value: result.risk.description },
                      { label: "Category", value: result.risk.category },
                      { label: "L/I", value: `${result.risk.likelihood} / ${result.risk.impact}` },
                    ]}
                  />
                  <EntityCard
                    type="Control"
                    color="#10b981"
                    data={[
                      { label: "Description", value: result.control.description },
                      { label: "Nature", value: result.control.nature },
                      ...(result.control.frequency ? [{ label: "Frequency", value: result.control.frequency }] : []),
                    ]}
                  />
                  {result.checkpoints && result.checkpoints.length > 0 && (
                    <EntityCard
                      type="CheckPoints"
                      color="#06b6d4"
                      data={result.checkpoints.map((cp, i) => ({
                        label: `#${i + 1}`,
                        value: cp.description,
                      }))}
                    />
                  )}
                  {result.requiredEvidence && result.requiredEvidence.length > 0 && (
                    <EntityCard
                      type="Evidence"
                      color="#f59e0b"
                      data={result.requiredEvidence.map((ev) => ({
                        label: ev.type,
                        value: ev.description,
                      }))}
                    />
                  )}
                </div>
              </div>

              {/* Right: Graph Preview */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-muted-foreground" />
                  <h3 className="text-sm font-medium">Ontology Preview</h3>
                </div>
                <OntologyPreview result={result} />
              </div>
            </div>
          )}

          {/* Saved confirmation */}
          {step === "saved" && (
            <div className="py-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-success/20 flex items-center justify-center">
                <Check className="w-8 h-8 text-success" />
              </div>
              <h3 className="text-lg font-medium mb-2">Successfully Added to Ontology</h3>
              <p className="text-sm text-muted-foreground">
                The new RCM structure has been saved and is now visible in the Ontology Explorer.
              </p>
            </div>
          )}

          {/* Actions */}
          {step === "preview" && (
            <div className="flex gap-3 pt-2 border-t border-border">
              <Button variant="outline" onClick={handleReset} className="gap-2 bg-transparent">
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
              <Button onClick={handleSave} className="flex-1 gap-2">
                <Save className="w-4 h-4" />
                Confirm & Save to Ontology
              </Button>
            </div>
          )}

          {/* API hint */}
          <div className="p-3 rounded-lg bg-muted/30 border border-border/50 text-xs text-muted-foreground">
            <strong>Backend API:</strong> POST /api/rcm/structure → Preview, POST /api/ontology/save → Persist
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function EntityCard({
  type,
  color,
  data,
}: {
  type: string;
  color: string;
  data: { label: string; value: string }[];
}) {
  return (
    <div
      className="p-3 rounded-lg border"
      style={{
        borderColor: `${color}30`,
        backgroundColor: `${color}08`,
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-xs font-medium" style={{ color }}>
          {type}
        </span>
      </div>
      <div className="space-y-1">
        {data.map((item) => (
          <div key={item.label} className="text-xs">
            <span className="text-muted-foreground">{item.label}: </span>
            <span className="text-foreground">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
