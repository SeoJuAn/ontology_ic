"use client";

import { useState } from "react";
import type { PatternDefinition, CheckPointMethod } from "@/lib/schema-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Plus,
  Trash2,
  Edit2,
  ChevronDown,
  ChevronRight,
  Puzzle,
  CheckCircle,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PatternLibraryProps {
  patterns: PatternDefinition[];
  checkpointMethods: CheckPointMethod[];
  onAdd: (pattern: PatternDefinition) => void;
  onUpdate: (pattern: PatternDefinition) => void;
  onDelete: (id: string) => void;
}

export function PatternLibrary({
  patterns,
  checkpointMethods,
  onAdd,
  onUpdate,
  onDelete,
}: PatternLibraryProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingPattern, setEditingPattern] = useState<PatternDefinition | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleSavePattern = () => {
    if (!editingPattern) return;

    if (patterns.find((p) => p.id === editingPattern.id)) {
      onUpdate(editingPattern);
    } else {
      onAdd(editingPattern);
    }

    setEditingPattern(null);
    setIsDialogOpen(false);
  };

  const handleNewPattern = () => {
    const newId = `P-${String(patterns.length + 1).padStart(3, "0")}`;
    setEditingPattern({
      id: newId,
      name: "",
      description: "",
      parameters: [],
      defaultCheckpoints: [],
      requiredEvidenceTypes: [],
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-3">
      {/* Pattern List */}
      <div className="space-y-2">
        {patterns.map((pattern) => (
          <div
            key={pattern.id}
            className={cn(
              "rounded-lg border transition-all",
              expandedId === pattern.id
                ? "border-primary/30 bg-primary/5"
                : "border-border bg-card"
            )}
          >
            {/* Pattern Header */}
            <div
              className="flex items-center gap-3 p-3 cursor-pointer"
              onClick={() => setExpandedId(expandedId === pattern.id ? null : pattern.id)}
            >
              <button className="p-0.5">
                {expandedId === pattern.id ? (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                )}
              </button>

              <div className="p-1.5 rounded bg-violet-500/10">
                <Puzzle className="w-4 h-4 text-violet-500" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {pattern.id}
                  </Badge>
                  <span className="font-medium text-sm">{pattern.name}</span>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {pattern.description}
                </p>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingPattern(pattern);
                    setIsDialogOpen(true);
                  }}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(pattern.id);
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            {/* Expanded Content */}
            {expandedId === pattern.id && (
              <div className="px-4 pb-4 pt-0 border-t border-border/50 space-y-4">
                {/* Parameters */}
                <div className="mt-3">
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                    <span>Parameters</span>
                    <Badge variant="secondary" className="text-[10px] h-4">
                      {pattern.parameters.length}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {pattern.parameters.map((param) => (
                      <div
                        key={param.name}
                        className="flex items-center gap-2 p-2 rounded bg-muted/30 text-xs"
                      >
                        <span className="font-mono font-medium">{param.name}</span>
                        <Badge variant="outline" className="text-[10px] h-4 font-mono">
                          {param.type}
                        </Badge>
                        {param.required && (
                          <span className="text-amber-500 text-[10px]">*</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* CheckPoints */}
                <div>
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    <span>Default CheckPoints</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {pattern.defaultCheckpoints.map((cpId) => {
                      const method = checkpointMethods.find((m) => m.id === cpId);
                      return (
                        <Badge
                          key={cpId}
                          variant="secondary"
                          className="text-xs gap-1"
                        >
                          <CheckCircle className="w-3 h-3 text-cyan-500" />
                          {method?.name || cpId}
                        </Badge>
                      );
                    })}
                  </div>
                </div>

                {/* Required Evidence */}
                <div>
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    <span>Required Evidence</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {pattern.requiredEvidenceTypes.map((evType) => (
                      <Badge
                        key={evType}
                        variant="outline"
                        className="text-xs gap-1"
                      >
                        <FileText className="w-3 h-3 text-amber-500" />
                        {evType}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Pattern Button */}
      <Button
        variant="outline"
        size="sm"
        className="w-full gap-2"
        onClick={handleNewPattern}
      >
        <Plus className="w-4 h-4" />
        Create Pattern
      </Button>

      {/* Edit Pattern Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Puzzle className="w-5 h-5 text-violet-500" />
              {editingPattern?.id && patterns.find((p) => p.id === editingPattern.id)
                ? "Edit Pattern"
                : "New Pattern"}
            </DialogTitle>
          </DialogHeader>

          {editingPattern && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">ID</label>
                  <Input
                    value={editingPattern.id}
                    disabled
                    className="h-9 mt-1 font-mono"
                  />
                </div>
                <div className="col-span-3">
                  <label className="text-xs font-medium text-muted-foreground">Name</label>
                  <Input
                    value={editingPattern.name}
                    onChange={(e) =>
                      setEditingPattern({ ...editingPattern, name: e.target.value })
                    }
                    placeholder="Pattern name"
                    className="h-9 mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground">Description</label>
                <Textarea
                  value={editingPattern.description}
                  onChange={(e) =>
                    setEditingPattern({ ...editingPattern, description: e.target.value })
                  }
                  placeholder="Describe what this pattern does..."
                  className="mt-1 min-h-[80px]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-2 block">
                  Default CheckPoints
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {checkpointMethods.map((method) => (
                    <label
                      key={method.id}
                      className="flex items-center gap-2 p-2 rounded border border-border hover:bg-muted/30 cursor-pointer"
                    >
                      <Checkbox
                        checked={editingPattern.defaultCheckpoints.includes(method.id)}
                        onCheckedChange={(checked) => {
                          const newCheckpoints = checked
                            ? [...editingPattern.defaultCheckpoints, method.id]
                            : editingPattern.defaultCheckpoints.filter((id) => id !== method.id);
                          setEditingPattern({
                            ...editingPattern,
                            defaultCheckpoints: newCheckpoints,
                          });
                        }}
                      />
                      <div>
                        <div className="text-sm font-medium">{method.name}</div>
                        <div className="text-xs text-muted-foreground">{method.description}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-2 block">
                  Required Evidence Types (comma-separated)
                </label>
                <Input
                  value={editingPattern.requiredEvidenceTypes.join(", ")}
                  onChange={(e) =>
                    setEditingPattern({
                      ...editingPattern,
                      requiredEvidenceTypes: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="e.g., 승인문서, 대사보고서"
                  className="h-9"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSavePattern} disabled={!editingPattern?.name}>
              Save Pattern
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
