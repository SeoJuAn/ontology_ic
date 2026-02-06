'use client';

import { GlassCardHeader, GlassCardContent, GlassCardTitle } from '@/components/platform/glass-card';
import { Button } from '@/components/ui/button';
import {
  FileSearch,
  Network,
  AlertTriangle,
  ClipboardCheck,
  Upload,
  RefreshCw,
} from 'lucide-react';

const tools = [
  {
    id: 'analyze-evidence',
    icon: FileSearch,
    label: 'Analyze Evidence',
    description: 'Parse and validate documents',
  },
  {
    id: 'query-graph',
    icon: Network,
    label: 'Query Graph',
    description: 'Search ontology relationships',
  },
  {
    id: 'detect-anomaly',
    icon: AlertTriangle,
    label: 'Detect Anomalies',
    description: 'Find control gaps',
  },
  {
    id: 'generate-checklist',
    icon: ClipboardCheck,
    label: 'Generate Checklist',
    description: 'Create test procedures',
  },
];

export function AgentTools() {
  return (
    <div className="border-t border-border">
      <GlassCardHeader>
        <GlassCardTitle>Agent Tools</GlassCardTitle>
      </GlassCardHeader>

      <GlassCardContent className="space-y-2">
        {tools.map((tool) => (
          <button
            key={tool.id}
            className="w-full flex items-center gap-3 p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
              <tool.icon className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{tool.label}</p>
              <p className="text-[10px] text-muted-foreground">{tool.description}</p>
            </div>
          </button>
        ))}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button variant="outline" size="sm" className="flex-1 gap-1 bg-transparent">
            <Upload className="w-3 h-3" />
            Upload
          </Button>
          <Button variant="outline" size="sm" className="flex-1 gap-1 bg-transparent">
            <RefreshCw className="w-3 h-3" />
            Sync
          </Button>
        </div>

        {/* API Hint */}
        <div className="p-2 rounded bg-muted/30 mt-3">
          <p className="text-[10px] text-muted-foreground">
            <strong>Backend:</strong> POST /api/agent/chat
          </p>
          <p className="text-[10px] text-muted-foreground">
            Tools call ontology APIs dynamically
          </p>
        </div>
      </GlassCardContent>
    </div>
  );
}
