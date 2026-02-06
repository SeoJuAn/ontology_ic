"use client";

import { useState } from "react";
import type {
  OntologySchema,
  NodeTypeDefinition,
  RelationTypeDefinition,
  PatternDefinition,
  CheckPointMethod,
} from "@/lib/schema-types";
import { NodeTypeCard } from "./node-type-card";
import { RelationTypeList } from "./relation-type-list";
import { PatternLibrary } from "./pattern-library";
import { CheckPointList } from "./checkpoint-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  GlassCard,
  GlassCardHeader,
  GlassCardContent,
  GlassCardTitle,
} from "@/components/platform/glass-card";
import {
  Save,
  RotateCcw,
  Plus,
  Database,
  GitBranch,
  Puzzle,
  CheckCircle,
  Download,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SchemaEditorProps {
  schema: OntologySchema;
  onChange: (schema: OntologySchema) => void;
  onSave: () => void;
  onReset: () => void;
  isSaving?: boolean;
  hasChanges?: boolean;
}

export function SchemaEditor({
  schema,
  onChange,
  onSave,
  onReset,
  isSaving = false,
  hasChanges = false,
}: SchemaEditorProps) {
  const [selectedNodeType, setSelectedNodeType] = useState<string | null>(null);
  const [newNodeTypeName, setNewNodeTypeName] = useState("");

  // Node Type handlers
  const handleAddNodeType = () => {
    if (!newNodeTypeName.trim()) return;

    const newNodeType: NodeTypeDefinition = {
      id: newNodeTypeName.trim(),
      name: newNodeTypeName.trim(),
      description: "",
      color: `#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0")}`,
      icon: "file",
      properties: [],
    };

    onChange({
      ...schema,
      nodeTypes: [...schema.nodeTypes, newNodeType],
    });
    setNewNodeTypeName("");
  };

  const handleUpdateNodeType = (updated: NodeTypeDefinition) => {
    onChange({
      ...schema,
      nodeTypes: schema.nodeTypes.map((nt) =>
        nt.id === updated.id ? updated : nt
      ),
    });
  };

  const handleDeleteNodeType = (id: string) => {
    onChange({
      ...schema,
      nodeTypes: schema.nodeTypes.filter((nt) => nt.id !== id),
    });
    if (selectedNodeType === id) setSelectedNodeType(null);
  };

  // Relation Type handlers
  const handleAddRelationType = (relation: RelationTypeDefinition) => {
    onChange({
      ...schema,
      relationTypes: [...schema.relationTypes, relation],
    });
  };

  const handleDeleteRelationType = (id: string) => {
    onChange({
      ...schema,
      relationTypes: schema.relationTypes.filter((rt) => rt.id !== id),
    });
  };

  // Pattern handlers
  const handleAddPattern = (pattern: PatternDefinition) => {
    onChange({
      ...schema,
      patterns: [...schema.patterns, pattern],
    });
  };

  const handleUpdatePattern = (pattern: PatternDefinition) => {
    onChange({
      ...schema,
      patterns: schema.patterns.map((p) =>
        p.id === pattern.id ? pattern : p
      ),
    });
  };

  const handleDeletePattern = (id: string) => {
    onChange({
      ...schema,
      patterns: schema.patterns.filter((p) => p.id !== id),
    });
  };

  // CheckPoint Method handlers
  const handleAddCheckpointMethod = (method: CheckPointMethod) => {
    onChange({
      ...schema,
      checkpointMethods: [...schema.checkpointMethods, method],
    });
  };

  const handleUpdateCheckpointMethod = (method: CheckPointMethod) => {
    onChange({
      ...schema,
      checkpointMethods: schema.checkpointMethods.map((m) =>
        m.id === method.id ? method : m
      ),
    });
  };

  const handleDeleteCheckpointMethod = (id: string) => {
    onChange({
      ...schema,
      checkpointMethods: schema.checkpointMethods.filter((m) => m.id !== id),
    });
  };

  // Export/Import
  const handleExport = () => {
    const dataStr = JSON.stringify(schema, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ontology-schema-${schema.version}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        onChange(imported);
      } catch (error) {
        console.error("Failed to parse schema file:", error);
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="text-xs font-mono">
            v{schema.version}
          </Badge>
          {hasChanges && (
            <Badge className="bg-amber-500/20 text-amber-500 border-0 text-xs">
              Unsaved changes
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label className="cursor-pointer">
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
            <Button variant="outline" size="sm" className="gap-1.5" asChild>
              <span>
                <Upload className="w-3.5 h-3.5" />
                Import
              </span>
            </Button>
          </label>

          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={handleExport}
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </Button>

          <div className="w-px h-6 bg-border" />

          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5"
            onClick={onReset}
            disabled={!hasChanges}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </Button>

          <Button
            size="sm"
            className="gap-1.5"
            onClick={onSave}
            disabled={!hasChanges || isSaving}
          >
            <Save className="w-3.5 h-3.5" />
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="node-types" className="space-y-4">
        <TabsList className="glass-panel p-1">
          <TabsTrigger value="node-types" className="gap-2">
            <Database className="w-4 h-4" />
            Node Types
            <Badge variant="secondary" className="h-5 text-[10px]">
              {schema.nodeTypes.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="relations" className="gap-2">
            <GitBranch className="w-4 h-4" />
            Relations
            <Badge variant="secondary" className="h-5 text-[10px]">
              {schema.relationTypes.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="patterns" className="gap-2">
            <Puzzle className="w-4 h-4" />
            Patterns
            <Badge variant="secondary" className="h-5 text-[10px]">
              {schema.patterns.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="checkpoints" className="gap-2">
            <CheckCircle className="w-4 h-4" />
            CheckPoints
            <Badge variant="secondary" className="h-5 text-[10px]">
              {schema.checkpointMethods.length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        {/* Node Types Tab */}
        <TabsContent value="node-types" className="space-y-4">
          <GlassCard variant="elevated">
            <GlassCardHeader>
              <GlassCardTitle className="flex items-center gap-2">
                <Database className="w-4 h-4 text-primary" />
                Node Types
              </GlassCardTitle>
              <p className="text-xs text-muted-foreground">
                Define the entity types in your ontology
              </p>
            </GlassCardHeader>
            <GlassCardContent className="space-y-3">
              {/* Add New Node Type */}
              <div className="flex gap-2 mb-4">
                <Input
                  placeholder="New node type name..."
                  value={newNodeTypeName}
                  onChange={(e) => setNewNodeTypeName(e.target.value)}
                  className="h-9"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddNodeType();
                  }}
                />
                <Button
                  size="sm"
                  className="gap-1.5 h-9"
                  onClick={handleAddNodeType}
                  disabled={!newNodeTypeName.trim()}
                >
                  <Plus className="w-4 h-4" />
                  Add
                </Button>
              </div>

              {/* Node Type List */}
              <div className="space-y-2">
                {schema.nodeTypes.map((nodeType) => (
                  <NodeTypeCard
                    key={nodeType.id}
                    nodeType={nodeType}
                    isSelected={selectedNodeType === nodeType.id}
                    onSelect={() => setSelectedNodeType(nodeType.id)}
                    onUpdate={handleUpdateNodeType}
                    onDelete={() => handleDeleteNodeType(nodeType.id)}
                  />
                ))}
              </div>
            </GlassCardContent>
          </GlassCard>
        </TabsContent>

        {/* Relations Tab */}
        <TabsContent value="relations" className="space-y-4">
          <GlassCard variant="elevated">
            <GlassCardHeader>
              <GlassCardTitle className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-primary" />
                Relationship Types
              </GlassCardTitle>
              <p className="text-xs text-muted-foreground">
                Define how nodes are connected to each other
              </p>
            </GlassCardHeader>
            <GlassCardContent>
              <RelationTypeList
                relations={schema.relationTypes}
                nodeTypes={schema.nodeTypes}
                onAdd={handleAddRelationType}
                onDelete={handleDeleteRelationType}
              />
            </GlassCardContent>
          </GlassCard>
        </TabsContent>

        {/* Patterns Tab */}
        <TabsContent value="patterns" className="space-y-4">
          <GlassCard variant="elevated">
            <GlassCardHeader>
              <GlassCardTitle className="flex items-center gap-2">
                <Puzzle className="w-4 h-4 text-violet-500" />
                Pattern Library
              </GlassCardTitle>
              <p className="text-xs text-muted-foreground">
                Reusable control pattern templates for RCM structuring
              </p>
            </GlassCardHeader>
            <GlassCardContent>
              <PatternLibrary
                patterns={schema.patterns}
                checkpointMethods={schema.checkpointMethods}
                onAdd={handleAddPattern}
                onUpdate={handleUpdatePattern}
                onDelete={handleDeletePattern}
              />
            </GlassCardContent>
          </GlassCard>
        </TabsContent>

        {/* CheckPoints Tab */}
        <TabsContent value="checkpoints" className="space-y-4">
          <GlassCard variant="elevated">
            <GlassCardHeader>
              <GlassCardTitle className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-cyan-500" />
                CheckPoint Methods
              </GlassCardTitle>
              <p className="text-xs text-muted-foreground">
                Verification methods that Agent uses to test controls
              </p>
            </GlassCardHeader>
            <GlassCardContent>
              <CheckPointList
                methods={schema.checkpointMethods}
                onAdd={handleAddCheckpointMethod}
                onUpdate={handleUpdateCheckpointMethod}
                onDelete={handleDeleteCheckpointMethod}
              />
            </GlassCardContent>
          </GlassCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
