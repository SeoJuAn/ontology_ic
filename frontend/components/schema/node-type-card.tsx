"use client";

import { useState } from "react";
import type { NodeTypeDefinition, PropertyDefinition } from "@/lib/schema-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
  GripVertical,
  Edit2,
  Check,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NodeTypeCardProps {
  nodeType: NodeTypeDefinition;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updated: NodeTypeDefinition) => void;
  onDelete: () => void;
}

export function NodeTypeCard({
  nodeType,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
}: NodeTypeCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [editingProperty, setEditingProperty] = useState<string | null>(null);
  const [newPropertyName, setNewPropertyName] = useState("");

  const handleAddProperty = () => {
    if (!newPropertyName.trim()) return;
    
    const newProperty: PropertyDefinition = {
      name: newPropertyName.trim(),
      type: "string",
      required: false,
    };
    
    onUpdate({
      ...nodeType,
      properties: [...nodeType.properties, newProperty],
    });
    setNewPropertyName("");
  };

  const handleUpdateProperty = (index: number, updates: Partial<PropertyDefinition>) => {
    const newProperties = [...nodeType.properties];
    newProperties[index] = { ...newProperties[index], ...updates };
    onUpdate({ ...nodeType, properties: newProperties });
  };

  const handleDeleteProperty = (index: number) => {
    const newProperties = nodeType.properties.filter((_, i) => i !== index);
    onUpdate({ ...nodeType, properties: newProperties });
  };

  return (
    <div
      className={cn(
        "rounded-lg border transition-all duration-200",
        isSelected
          ? "border-primary/50 bg-primary/5"
          : "border-border bg-card hover:border-border/80"
      )}
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 p-3 cursor-pointer"
        onClick={onSelect}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
          className="p-0.5 hover:bg-muted rounded"
        >
          {isExpanded ? (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          )}
        </button>

        <div
          className="w-3 h-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: nodeType.color }}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm truncate">{nodeType.name}</span>
            <Badge variant="outline" className="text-[10px] h-4">
              {nodeType.properties.length} props
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground truncate">
            {nodeType.description}
          </p>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 opacity-0 group-hover:opacity-100 hover:text-destructive"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Expanded Content - Properties */}
      {isExpanded && (
        <div className="px-3 pb-3 pt-0 border-t border-border/50">
          <div className="mt-3 space-y-2">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
              Properties
            </div>

            {nodeType.properties.map((prop, index) => (
              <div
                key={prop.name}
                className="flex items-center gap-2 p-2 rounded bg-muted/30 group"
              >
                <GripVertical className="w-3 h-3 text-muted-foreground/50" />
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono">{prop.name}</span>
                    <Badge 
                      variant="secondary" 
                      className="text-[10px] h-4 font-mono"
                    >
                      {prop.type}
                    </Badge>
                    {prop.required && (
                      <Badge 
                        variant="outline" 
                        className="text-[10px] h-4 text-amber-500 border-amber-500/30"
                      >
                        required
                      </Badge>
                    )}
                  </div>
                  {prop.description && (
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {prop.description}
                    </p>
                  )}
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100"
                  onClick={() => handleUpdateProperty(index, { required: !prop.required })}
                >
                  {prop.required ? (
                    <Check className="w-3 h-3 text-amber-500" />
                  ) : (
                    <X className="w-3 h-3 text-muted-foreground" />
                  )}
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 hover:text-destructive"
                  onClick={() => handleDeleteProperty(index)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))}

            {/* Add Property */}
            <div className="flex items-center gap-2 mt-3">
              <Input
                placeholder="New property name..."
                value={newPropertyName}
                onChange={(e) => setNewPropertyName(e.target.value)}
                className="h-8 text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddProperty();
                }}
              />
              <Button
                size="sm"
                variant="outline"
                className="h-8 gap-1"
                onClick={handleAddProperty}
                disabled={!newPropertyName.trim()}
              >
                <Plus className="w-3 h-3" />
                Add
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
