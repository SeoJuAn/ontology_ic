"use client";

import { useState, useMemo, useEffect } from "react";
import { Sidebar } from "@/components/platform/sidebar";
import { Header } from "@/components/platform/header";
import { OntologyGraph } from "@/components/ontology/ontology-graph";
import { NodeDetailPanel } from "@/components/ontology/node-detail-panel";
import { GraphFilters } from "@/components/ontology/graph-filters";
import { GraphLegend } from "@/components/ontology/graph-legend";
import { DigitalRain } from "@/components/platform/digital-rain";
import { nodeColors } from "@/lib/demo-data";
import { graphAPI } from "@/lib/api";
import type { GraphNode, GraphEdge, NodeType, OntologyNode } from "@/lib/ontology-types";
import { Network, Share2, Sparkles, Loader2, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

// Backend graph node type
interface BackendNode {
  id: string;
  type: string;
  label: string;
  properties: Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
  x?: number;
  y?: number;
}

// Backend graph edge type
interface BackendEdge {
  id: string;
  source?: string;
  sourceId?: string;
  target?: string;
  targetId?: string;
  type: string;
  label?: string;
}

// Backend graph response type
interface BackendGraph {
  nodes: BackendNode[];
  edges: BackendEdge[];
}

// Node sizes by type
const nodeSizes: Record<string, number> = {
  Process: 50,
  Risk: 40,
  RCM: 45,
  Control: 40,
  Sample: 35,
  Evidence: 30,
  Person: 35,
  TestResult: 35,
  Pattern: 45,
  CheckPoint: 35,
  EvidenceType: 35,
};

// Transform backend node to frontend GraphNode
function transformNode(backendNode: BackendNode): GraphNode {
  const nodeType = backendNode.type as NodeType;
  
  // Create a minimal OntologyNode from backend data
  const data: OntologyNode = {
    id: backendNode.id,
    type: nodeType,
    ...backendNode.properties,
    createdAt: backendNode.createdAt || new Date().toISOString(),
  } as OntologyNode;

  return {
    id: backendNode.id,
    type: nodeType,
    label: backendNode.label,
    data,
    x: backendNode.x,
    y: backendNode.y,
    color: nodeColors[backendNode.type] || "#888888",
    size: nodeSizes[backendNode.type] || 35,
  };
}

// Transform backend edge to frontend GraphEdge
function transformEdge(backendEdge: BackendEdge): GraphEdge {
  return {
    id: backendEdge.id,
    source: backendEdge.source || backendEdge.sourceId || "",
    target: backendEdge.target || backendEdge.targetId || "",
    type: backendEdge.type as GraphEdge["type"],
    label: backendEdge.label || backendEdge.type.replace(/_/g, " "),
    animated: backendEdge.type === "EVIDENCED_BY" || backendEdge.type === "HAS_RESULT",
  };
}

// Empty graph as initial state (no demo data)
const emptyGraphData = { nodes: [] as GraphNode[], edges: [] as GraphEdge[] };

export default function OntologyPage() {
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  // Filters match actual node types from Neo4j (no RCM - it's stored as Control)
  const [activeFilters, setActiveFilters] = useState<NodeType[]>([
    "Process",
    "Risk",
    "Control",
    "Pattern",
    "CheckPoint",
    "EvidenceType",
  ]);
  
  // State for API data
  const [graphData, setGraphData] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] }>(emptyGraphData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch graph data from backend (Neo4j only, no fallback)
  const fetchGraphData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await graphAPI.getGraph() as BackendGraph;
      console.log("=== RAW API RESPONSE ===", response);
      
      // Transform backend data to frontend format
      const nodes = response.nodes.map(transformNode);
      const edges = response.edges.map(transformEdge);
      
      console.log("=== TRANSFORMED NODES ===", nodes);
      console.log("=== NODE TYPES ===", nodes.map(n => n.type));
      
      setGraphData({ nodes, edges });
    } catch (err) {
      console.error("Failed to fetch graph data:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch graph data");
      // Keep empty graph on error (no demo fallback)
      setGraphData(emptyGraphData);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch data on mount
  useEffect(() => {
    fetchGraphData();
  }, []);

  const filteredNodes = useMemo(() => {
    const filtered = graphData.nodes.filter((node) => activeFilters.includes(node.type));
    console.log("=== FILTERING ===", {
      totalNodes: graphData.nodes.length,
      activeFilters,
      filteredCount: filtered.length,
      filteredTypes: filtered.map(n => n.type),
    });
    return filtered;
  }, [graphData.nodes, activeFilters]);

  const filteredEdges = useMemo(
    () =>
      graphData.edges.filter(
        (edge) =>
          filteredNodes.some((n) => n.id === edge.source) &&
          filteredNodes.some((n) => n.id === edge.target)
      ),
    [graphData.edges, filteredNodes]
  );

  const stats = useMemo(() => {
    return {
      totalNodes: filteredNodes.length,
      totalEdges: filteredEdges.length,
      nodesByType: Object.entries(
        filteredNodes.reduce((acc, node) => {
          acc[node.type] = (acc[node.type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      ),
    };
  }, [filteredNodes, filteredEdges]);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <DigitalRain />
      <Sidebar />
      
      <main className="pl-60 transition-[padding] duration-300 relative z-10">
        <Header
          title="Ontology Explorer"
          subtitle="Knowledge graph visualization"
        />

        <div className="relative h-[calc(100vh-3.5rem)] overflow-hidden">
          {/* Graph Canvas */}
          <div className="absolute inset-0">
            <OntologyGraph
              nodes={filteredNodes}
              edges={filteredEdges}
              onNodeSelect={setSelectedNode}
              selectedNodeId={selectedNode?.id}
            />
          </div>

          {/* Top-left: Stats & Filters */}
          <div className="absolute top-4 left-4 z-10 space-y-3">
            {/* Stats bar with glass effect */}
            <div className="glass-elevated rounded-xl px-5 py-3 flex items-center gap-5">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-primary/10">
                  <Network className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <div className="text-lg font-bold text-foreground">{stats.totalNodes}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Entities</div>
                </div>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-accent/10">
                  <Share2 className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <div className="text-lg font-bold text-foreground">{stats.totalEdges}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Relations</div>
                </div>
              </div>
              <div className="w-px h-10 bg-white/10" />
              <Button
                variant="ghost"
                size="icon"
                onClick={fetchGraphData}
                disabled={isLoading}
                className="h-8 w-8"
                title="Refresh graph data"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
              </Button>
            </div>
            
            {/* Error indicator */}
            {error && (
              <div className="glass-panel rounded-lg px-3 py-2 text-xs text-destructive flex items-center gap-2">
                <AlertCircle className="w-3 h-3" />
                {error}
              </div>
            )}

            {/* Filters */}
            <GraphFilters
              activeFilters={activeFilters}
              onFilterChange={setActiveFilters}
            />
          </div>

          {/* Bottom-left: Legend */}
          <div className="absolute bottom-4 left-4 z-10">
            <GraphLegend />
          </div>

          {/* Top-right: Node distribution */}
          {!selectedNode && (
            <div className="absolute top-4 right-4 z-10 w-72 glass-elevated rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">
                  Entity Distribution
                </h3>
              </div>
              <div className="p-4 space-y-3">
                {stats.nodesByType.map(([type, count]) => {
                  const percentage = Math.round((count / stats.totalNodes) * 100);
                  return (
                    <div key={type} className="group">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2 h-2 rounded-full shadow-lg"
                            style={{ 
                              backgroundColor: nodeColors[type],
                              boxShadow: `0 0 8px ${nodeColors[type]}60`
                            }}
                          />
                          <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                            {type}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-foreground">{count}</span>
                      </div>
                      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: nodeColors[type],
                            boxShadow: `0 0 10px ${nodeColors[type]}50`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Right: Detail Panel */}
          {selectedNode && (
            <div className="absolute top-4 right-4 bottom-4 z-10 w-80">
              <NodeDetailPanel
                node={selectedNode}
                onClose={() => setSelectedNode(null)}
              />
            </div>
          )}

          {/* Bottom-right: Help text */}
          <div className="absolute bottom-4 right-4 z-10 glass-panel rounded-lg px-3 py-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <kbd className="px-1.5 py-0.5 rounded bg-white/5 text-[10px] font-mono">Scroll</kbd>
              <span>to zoom</span>
              <span className="text-white/20">|</span>
              <kbd className="px-1.5 py-0.5 rounded bg-white/5 text-[10px] font-mono">Drag</kbd>
              <span>to pan</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
