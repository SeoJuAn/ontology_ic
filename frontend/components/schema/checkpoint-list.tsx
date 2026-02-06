"use client";

import { useState } from "react";
import type { CheckPointMethod } from "@/lib/schema-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Trash2, Edit2, CheckCircle, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckPointListProps {
  methods: CheckPointMethod[];
  onAdd: (method: CheckPointMethod) => void;
  onUpdate: (method: CheckPointMethod) => void;
  onDelete: (id: string) => void;
}

export function CheckPointList({
  methods,
  onAdd,
  onUpdate,
  onDelete,
}: CheckPointListProps) {
  const [editingMethod, setEditingMethod] = useState<CheckPointMethod | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newInputName, setNewInputName] = useState("");

  const handleSave = () => {
    if (!editingMethod) return;

    if (methods.find((m) => m.id === editingMethod.id)) {
      onUpdate(editingMethod);
    } else {
      onAdd(editingMethod);
    }

    setEditingMethod(null);
    setIsDialogOpen(false);
  };

  const handleNewMethod = () => {
    setEditingMethod({
      id: "",
      name: "",
      description: "",
      requiredInputs: [],
      outputType: "pass_fail",
    });
    setIsDialogOpen(true);
  };

  const handleAddInput = () => {
    if (!newInputName.trim() || !editingMethod) return;
    setEditingMethod({
      ...editingMethod,
      requiredInputs: [...editingMethod.requiredInputs, newInputName.trim()],
    });
    setNewInputName("");
  };

  const handleRemoveInput = (input: string) => {
    if (!editingMethod) return;
    setEditingMethod({
      ...editingMethod,
      requiredInputs: editingMethod.requiredInputs.filter((i) => i !== input),
    });
  };

  const getOutputTypeColor = (type: string) => {
    switch (type) {
      case "pass_fail":
        return "text-emerald-500 border-emerald-500/30";
      case "score":
        return "text-blue-500 border-blue-500/30";
      case "value":
        return "text-violet-500 border-violet-500/30";
      default:
        return "";
    }
  };

  return (
    <div className="space-y-3">
      {/* Method List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {methods.map((method) => (
          <div
            key={method.id}
            className="p-3 rounded-lg border border-border bg-card hover:border-border/80 transition-colors group"
          >
            <div className="flex items-start gap-3">
              <div className="p-1.5 rounded bg-cyan-500/10 mt-0.5">
                <CheckCircle className="w-4 h-4 text-cyan-500" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{method.name}</span>
                  <Badge
                    variant="outline"
                    className={cn("text-[10px] h-4", getOutputTypeColor(method.outputType))}
                  >
                    {method.outputType}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {method.description}
                </p>

                {method.requiredInputs.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {method.requiredInputs.map((input) => (
                      <Badge
                        key={input}
                        variant="secondary"
                        className="text-[10px] h-4 font-mono"
                      >
                        {input}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => {
                    setEditingMethod(method);
                    setIsDialogOpen(true);
                  }}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 hover:text-destructive"
                  onClick={() => onDelete(method.id)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Method Button */}
      <Button
        variant="outline"
        size="sm"
        className="w-full gap-2"
        onClick={handleNewMethod}
      >
        <Plus className="w-4 h-4" />
        Add CheckPoint Method
      </Button>

      {/* Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-cyan-500" />
              {editingMethod?.id && methods.find((m) => m.id === editingMethod.id)
                ? "Edit CheckPoint Method"
                : "New CheckPoint Method"}
            </DialogTitle>
          </DialogHeader>

          {editingMethod && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">
                    ID (snake_case)
                  </label>
                  <Input
                    value={editingMethod.id}
                    onChange={(e) =>
                      setEditingMethod({
                        ...editingMethod,
                        id: e.target.value.toLowerCase().replace(/\s+/g, "_"),
                      })
                    }
                    placeholder="e.g., amount_matching"
                    className="h-9 mt-1 font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Name</label>
                  <Input
                    value={editingMethod.name}
                    onChange={(e) =>
                      setEditingMethod({ ...editingMethod, name: e.target.value })
                    }
                    placeholder="e.g., 금액대사"
                    className="h-9 mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground">Description</label>
                <Textarea
                  value={editingMethod.description}
                  onChange={(e) =>
                    setEditingMethod({ ...editingMethod, description: e.target.value })
                  }
                  placeholder="Describe what this checkpoint method verifies..."
                  className="mt-1 min-h-[80px]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground">Output Type</label>
                <Select
                  value={editingMethod.outputType}
                  onValueChange={(v) =>
                    setEditingMethod({
                      ...editingMethod,
                      outputType: v as "pass_fail" | "score" | "value",
                    })
                  }
                >
                  <SelectTrigger className="h-9 mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pass_fail">
                      <div className="flex items-center gap-2">
                        <Zap className="w-3 h-3 text-emerald-500" />
                        Pass / Fail
                      </div>
                    </SelectItem>
                    <SelectItem value="score">
                      <div className="flex items-center gap-2">
                        <Zap className="w-3 h-3 text-blue-500" />
                        Score (0-100)
                      </div>
                    </SelectItem>
                    <SelectItem value="value">
                      <div className="flex items-center gap-2">
                        <Zap className="w-3 h-3 text-violet-500" />
                        Value
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-2 block">
                  Required Inputs
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {editingMethod.requiredInputs.map((input) => (
                    <Badge
                      key={input}
                      variant="secondary"
                      className="text-xs gap-1 cursor-pointer hover:bg-destructive/20"
                      onClick={() => handleRemoveInput(input)}
                    >
                      {input}
                      <span className="text-muted-foreground">&times;</span>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newInputName}
                    onChange={(e) => setNewInputName(e.target.value)}
                    placeholder="Input name..."
                    className="h-8 font-mono text-sm"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddInput();
                    }}
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8"
                    onClick={handleAddInput}
                    disabled={!newInputName.trim()}
                  >
                    Add
                  </Button>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={!editingMethod?.id || !editingMethod?.name}
            >
              Save Method
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
