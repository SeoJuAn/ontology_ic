"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
  Panel,
  type Node,
  type Edge,
  type NodeTypes,
  Handle,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { GraphNode, GraphEdge } from "@/lib/ontology-types";
import { nodeColors } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

interface OntologyGraphProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  onNodeSelect: (node: GraphNode | null) => void;
  selectedNodeId?: string;
  className?: string;
}

const NODE_ICONS: Record<string, string> = {
  Process: "P",
  Risk: "R",
  RCM: "M",
  Control: "C",
  Sample: "S",
  Evidence: "E",
  Person: "U",
  TestResult: "T",
  Pattern: "T",
  CheckPoint: "✓",
  EvidenceType: "D",
};

// Custom Node Component
function OntologyNode({ data, selected }: { data: { label: string; nodeType: string; graphNode: GraphNode }; selected: boolean }) {
  const color = nodeColors[data.nodeType] || "#888";
  const icon = NODE_ICONS[data.nodeType] || "?";

  return (
    <div className="relative group">
      {/* Handles for edges */}
      <Handle type="target" position={Position.Top} className="!bg-transparent !border-0 !w-4 !h-4" />
      <Handle type="target" position={Position.Left} className="!bg-transparent !border-0 !w-4 !h-4" />
      <Handle type="source" position={Position.Bottom} className="!bg-transparent !border-0 !w-4 !h-4" />
      <Handle type="source" position={Position.Right} className="!bg-transparent !border-0 !w-4 !h-4" />
      
      {/* Selection ring */}
      {selected && (
        <div 
          className="absolute -inset-3 rounded-full animate-pulse"
          style={{ 
            background: `radial-gradient(circle, ${color}30 0%, transparent 70%)`,
            boxShadow: `0 0 20px ${color}40`,
          }}
        />
      )}
      
      {/* Node circle */}
      <div
        className={cn(
          "relative w-14 h-14 rounded-full flex items-center justify-center cursor-pointer",
          "border-2 transition-all duration-200",
          "hover:scale-110",
          selected && "scale-110"
        )}
        style={{
          backgroundColor: `${color}15`,
          borderColor: selected ? color : `${color}60`,
          boxShadow: selected 
            ? `0 0 24px ${color}50, inset 0 0 12px ${color}20` 
            : `0 0 8px ${color}20`,
        }}
      >
        {/* Inner glow */}
        <div 
          className="absolute inset-2 rounded-full opacity-30"
          style={{ background: `radial-gradient(circle at 30% 30%, ${color}40, transparent 70%)` }}
        />
        
        {/* Icon */}
        <span 
          className="relative text-lg font-bold font-mono"
          style={{ color }}
        >
          {icon}
        </span>
      </div>
      
      {/* Label */}
      <div 
        className={cn(
          "absolute left-1/2 -translate-x-1/2 top-full mt-2 px-2 py-1 rounded",
          "text-[10px] text-center whitespace-nowrap max-w-[100px] truncate",
          "bg-background border border-border/50",
          "opacity-0 group-hover:opacity-100 transition-opacity duration-200",
          selected && "opacity-100"
        )}
      >
        <div className="font-medium text-foreground">{data.nodeType}</div>
        <div className="text-muted-foreground truncate">{data.label}</div>
      </div>
    </div>
  );
}

const nodeTypes: NodeTypes = {
  ontology: OntologyNode,
};

export function OntologyGraph({
  nodes: graphNodes,
  edges: graphEdges,
  onNodeSelect,
  selectedNodeId,
  className,
}: OntologyGraphProps) {
  const [isReady, setIsReady] = useState(false);

  // Convert graph nodes to React Flow nodes with Star Schema layout
  // Control(RCM) at center, with related nodes arranged around it
  const initialNodes = useMemo(() => {
    const typeGroups: Record<string, GraphNode[]> = {};

    graphNodes.forEach((node) => {
      if (!typeGroups[node.type]) typeGroups[node.type] = [];
      typeGroups[node.type].push(node);
    });

    const result: Node[] = [];
    const centerX = 500;
    const centerY = 400;
    const spacing = 180;
    
    // Helper to create node
    const createNode = (node: GraphNode, x: number, y: number) => ({
      id: node.id,
      type: "ontology",
      position: { x, y },
      data: {
        label: node.label,
        nodeType: node.type,
        graphNode: node,
      },
      selected: node.id === selectedNodeId,
    });

    // Star Schema Layout:
    // 
    //                Process
    //                   |
    //                 Risk
    //                   |
    //   Pattern --- Control --- CheckPoints
    //                   |
    //            EvidenceTypes
    
    // 1. Control nodes at center (one per RCM)
    const controls = typeGroups["Control"] || [];
    controls.forEach((node, i) => {
      const offsetX = i * (spacing * 4);
      result.push(createNode(node, centerX + offsetX, centerY));
    });

    // For each Control, find related nodes via edges
    controls.forEach((control, controlIdx) => {
      const offsetX = controlIdx * (spacing * 4);
      const controlCenterX = centerX + offsetX;
      
      // Find connected nodes from edges
      const connectedNodeIds = new Set<string>();
      graphEdges.forEach(edge => {
        if (edge.source === control.id) connectedNodeIds.add(edge.target);
        if (edge.target === control.id) connectedNodeIds.add(edge.source);
      });

      // 2. Process - top (connected via Risk)
      const processes = typeGroups["Process"] || [];
      processes.forEach((node, i) => {
        // Check if this process is connected to this control's risk
        const risks = typeGroups["Risk"] || [];
        const connectedRisk = risks.find(r => {
          const hasRiskEdge = graphEdges.some(e => 
            (e.source === node.id && e.target === r.id) || 
            (e.source === r.id && e.target === node.id)
          );
          const riskToControl = graphEdges.some(e =>
            (e.source === r.id && e.target === control.id) ||
            (e.source === control.id && e.target === r.id)
          );
          return hasRiskEdge && riskToControl;
        });
        
        if (connectedRisk || processes.length === 1) {
          const x = controlCenterX + (i - (processes.length - 1) / 2) * 100;
          result.push(createNode(node, x, centerY - spacing * 2));
        }
      });

      // 3. Risk - between Process and Control
      const risks = typeGroups["Risk"] || [];
      risks.forEach((node, i) => {
        if (connectedNodeIds.has(node.id) || risks.length === 1) {
          const x = controlCenterX + (i - (risks.length - 1) / 2) * 100;
          result.push(createNode(node, x, centerY - spacing));
        }
      });

      // 4. Pattern - left of Control
      const patterns = typeGroups["Pattern"] || [];
      patterns.forEach((node, i) => {
        if (connectedNodeIds.has(node.id) || patterns.length === 1) {
          result.push(createNode(node, controlCenterX - spacing * 1.5, centerY + i * 80));
        }
      });

      // 5. CheckPoints - right of Control (stacked vertically)
      const checkpoints = (typeGroups["CheckPoint"] || []).filter(cp => 
        connectedNodeIds.has(cp.id) || graphEdges.some(e => e.source === control.id && e.target === cp.id)
      );
      checkpoints.forEach((node, i) => {
        const y = centerY - ((checkpoints.length - 1) / 2 - i) * 70;
        result.push(createNode(node, controlCenterX + spacing * 1.5, y));
      });

      // 6. EvidenceTypes - bottom of Control (spread horizontally)
      const evidenceTypes = (typeGroups["EvidenceType"] || []).filter(ev =>
        connectedNodeIds.has(ev.id) || graphEdges.some(e => e.source === control.id && e.target === ev.id)
      );
      evidenceTypes.forEach((node, i) => {
        const x = controlCenterX + (i - (evidenceTypes.length - 1) / 2) * 120;
        result.push(createNode(node, x, centerY + spacing));
      });
    });

    // Handle orphan nodes (not connected to any control)
    const placedIds = new Set(result.map(n => n.id));
    let orphanY = centerY + spacing * 2.5;
    
    ["Process", "Risk", "Pattern", "CheckPoint", "EvidenceType", "RCM", "Sample", "Evidence", "Person", "TestResult"].forEach(type => {
      const orphans = (typeGroups[type] || []).filter(n => !placedIds.has(n.id));
      orphans.forEach((node, i) => {
        result.push(createNode(node, centerX + i * 100, orphanY));
      });
      if (orphans.length > 0) orphanY += 80;
    });

    return result;
  }, [graphNodes, graphEdges, selectedNodeId]);

  // Convert graph edges to React Flow edges
  const initialEdges = useMemo(() => {
    return graphEdges.map((edge): Edge => {
      const isActive = edge.source === selectedNodeId || edge.target === selectedNodeId;
      const sourceNode = graphNodes.find(n => n.id === edge.source);
      const color = sourceNode ? nodeColors[sourceNode.type] : "#888";
      
      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: "default",
        animated: isActive,
        style: {
          stroke: isActive ? color : "var(--muted-foreground)",
          strokeWidth: isActive ? 2 : 1,
          opacity: isActive ? 0.8 : 0.3,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isActive ? color : "var(--muted-foreground)",
          width: 16,
          height: 16,
        },
        label: isActive ? edge.type.replace(/_/g, " ") : undefined,
        labelStyle: {
          fontSize: 9,
          fill: "var(--muted-foreground)",
          fontWeight: 500,
        },
        labelBgStyle: {
          fill: "var(--background)",
          fillOpacity: 0.8,
        },
        labelBgPadding: [4, 2] as [number, number],
        labelBgBorderRadius: 4,
      };
    });
  }, [graphEdges, graphNodes, selectedNodeId]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Update nodes/edges when props change
  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  // Handle node click
  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      const graphNode = node.data.graphNode as GraphNode;
      onNodeSelect(graphNode);
    },
    [onNodeSelect]
  );

  // Handle pane click (deselect)
  const onPaneClick = useCallback(() => {
    onNodeSelect(null);
  }, [onNodeSelect]);

  // Set ready after mount to avoid hydration issues
  useEffect(() => {
    setIsReady(true);
  }, []);

  if (!isReady) {
    return (
      <div className={cn("relative w-full h-full flex items-center justify-center", className)}>
        <div className="text-muted-foreground text-sm">Initializing graph...</div>
      </div>
    );
  }

  return (
    <div className={cn("relative w-full h-full", className)}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
        className="bg-transparent"
      >
        <Background 
          color="var(--muted-foreground)" 
          gap={40} 
          size={1}
          style={{ opacity: 0.1 }}
        />
        <Controls 
          className="!bg-background !border-border/50 !rounded-lg !shadow-lg [&>button]:!bg-transparent [&>button]:!border-border/30 [&>button]:!text-foreground [&>button:hover]:!bg-muted/50"
          showInteractive={false}
        />
        <MiniMap 
          className="!bg-background !border-border/50 !rounded-lg"
          nodeColor={(node) => {
            const nodeType = (node.data as { nodeType: string }).nodeType;
            return nodeColors[nodeType] || "#888";
          }}
          maskColor="rgba(0, 0, 0, 0.7)"
        />
        <Panel position="bottom-left" className="text-xs text-muted-foreground/60 flex items-center gap-3">
          <span>Scroll to zoom</span>
          <span className="text-muted-foreground/30">|</span>
          <span>Drag to pan</span>
          <span className="text-muted-foreground/30">|</span>
          <span>Click node for details</span>
        </Panel>
      </ReactFlow>
    </div>
  );
}
