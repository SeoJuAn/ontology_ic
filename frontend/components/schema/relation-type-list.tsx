"use client";

import { useState } from "react";
import type { RelationTypeDefinition, NodeTypeDefinition } from "@/lib/schema-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface RelationTypeListProps {
  relations: RelationTypeDefinition[];
  nodeTypes: NodeTypeDefinition[];
  onAdd: (relation: RelationTypeDefinition) => void;
  onDelete: (id: string) => void;
}

export function RelationTypeList({
  relations,
  nodeTypes,
  onAdd,
  onDelete,
}: RelationTypeListProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newRelation, setNewRelation] = useState<Partial<RelationTypeDefinition>>({
    name: "",
    sourceType: "",
    targetType: "",
  });

  const handleAdd = () => {
    if (!newRelation.name || !newRelation.sourceType || !newRelation.targetType) return;

    onAdd({
      id: newRelation.name,
      name: newRelation.name,
      sourceType: newRelation.sourceType,
      targetType: newRelation.targetType,
      description: newRelation.description,
    });

    setNewRelation({ name: "", sourceType: "", targetType: "" });
    setIsAdding(false);
  };

  const getNodeColor = (nodeTypeName: string) => {
    const nodeType = nodeTypes.find((n) => n.id === nodeTypeName);
    return nodeType?.color || "#888";
  };

  return (
    <div className="space-y-3">
      {/* Existing Relations */}
      <div className="space-y-2">
        {relations.map((relation) => (
          <div
            key={relation.id}
            className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50 group"
          >
            {/* Source Node */}
            <div className="flex items-center gap-2 min-w-[100px]">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: getNodeColor(relation.sourceType) }}
              />
              <span className="text-sm font-medium">{relation.sourceType}</span>
            </div>

            {/* Relation Arrow */}
            <div className="flex items-center gap-2 flex-1">
              <div className="h-px flex-1 bg-border" />
              <div className="flex items-center gap-1 px-2 py-1 rounded bg-background border border-border">
                <span className="text-xs font-mono text-muted-foreground">
                  {relation.name}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
              <div className="h-px flex-1 bg-border" />
            </div>

            {/* Target Node */}
            <div className="flex items-center gap-2 min-w-[100px]">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: getNodeColor(relation.targetType) }}
              />
              <span className="text-sm font-medium">{relation.targetType}</span>
            </div>

            {/* Delete Button */}
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 opacity-0 group-hover:opacity-100 hover:text-destructive"
              onClick={() => onDelete(relation.id)}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        ))}
      </div>

      {/* Add New Relation */}
      {isAdding ? (
        <div className="p-4 rounded-lg border border-primary/30 bg-primary/5 space-y-3">
          <div className="text-sm font-medium">New Relationship</div>
          
          <div className="grid grid-cols-3 gap-3">
            <Select
              value={newRelation.sourceType}
              onValueChange={(v) => setNewRelation({ ...newRelation, sourceType: v })}
            >
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Source Type" />
              </SelectTrigger>
              <SelectContent>
                {nodeTypes.map((nt) => (
                  <SelectItem key={nt.id} value={nt.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: nt.color }}
                      />
                      {nt.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              placeholder="RELATION_NAME"
              value={newRelation.name}
              onChange={(e) =>
                setNewRelation({ ...newRelation, name: e.target.value.toUpperCase().replace(/\s+/g, "_") })
              }
              className="h-9 font-mono text-sm"
            />

            <Select
              value={newRelation.targetType}
              onValueChange={(v) => setNewRelation({ ...newRelation, targetType: v })}
            >
              <SelectTrigger className="h-9">
                <SelectValue placeholder="Target Type" />
              </SelectTrigger>
              <SelectContent>
                {nodeTypes.map((nt) => (
                  <SelectItem key={nt.id} value={nt.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: nt.color }}
                      />
                      {nt.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Input
            placeholder="Description (optional)"
            value={newRelation.description || ""}
            onChange={(e) =>
              setNewRelation({ ...newRelation, description: e.target.value })
            }
            className="h-9"
          />

          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsAdding(false);
                setNewRelation({ name: "", sourceType: "", targetType: "" });
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleAdd}
              disabled={!newRelation.name || !newRelation.sourceType || !newRelation.targetType}
            >
              Add Relationship
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="w-full gap-2"
          onClick={() => setIsAdding(true)}
        >
          <Plus className="w-4 h-4" />
          Add Relationship
        </Button>
      )}
    </div>
  );
}
