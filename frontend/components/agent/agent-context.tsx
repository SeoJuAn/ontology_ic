'use client';

import type { RCM, Sample } from '@/lib/ontology-types';
import { GlassCard, GlassCardHeader, GlassCardContent, GlassCardTitle } from '@/components/platform/glass-card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { FileStack, TestTube, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AgentContextProps {
  selectedRCM: string;
  onRCMChange: (id: string) => void;
  rcms: RCM[];
  samples: Sample[];
}

export function AgentContext({
  selectedRCM,
  onRCMChange,
  rcms,
  samples,
}: AgentContextProps) {
  const currentRCM = rcms.find((r) => r.id === selectedRCM);
  const relatedSamples = samples.filter((s) => s.rcmId === selectedRCM);

  return (
    <div className="flex-1 overflow-y-auto">
      <GlassCardHeader className="sticky top-0 bg-background z-10">
        <GlassCardTitle>Ontology Context</GlassCardTitle>
      </GlassCardHeader>

      <GlassCardContent className="space-y-4">
        {/* RCM Selector */}
        <div>
          <label className="text-xs text-muted-foreground mb-2 block">
            Active RCM
          </label>
          <Select value={selectedRCM} onValueChange={onRCMChange}>
            <SelectTrigger className="bg-secondary border-border">
              <SelectValue placeholder="Select RCM" />
            </SelectTrigger>
            <SelectContent>
              {rcms.map((rcm) => (
                <SelectItem key={rcm.id} value={rcm.id}>
                  {rcm.rcmId}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Current RCM Info */}
        {currentRCM && (
          <div className="p-3 rounded-lg bg-secondary/50 space-y-2">
            <div className="flex items-center gap-2">
              <FileStack className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">
                {currentRCM.rcmId}
              </span>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2">
              {currentRCM.objective}
            </p>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-[10px]">
                {currentRCM.frequency}
              </Badge>
              <Badge variant="outline" className="text-[10px]">
                {currentRCM.controlType}
              </Badge>
            </div>
          </div>
        )}

        {/* Related Samples */}
        <div>
          <h4 className="text-xs text-muted-foreground mb-2">
            Related Samples ({relatedSamples.length})
          </h4>
          <div className="space-y-2">
            {relatedSamples.map((sample) => (
              <div
                key={sample.id}
                className="p-2 rounded-lg bg-secondary/30 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <TestTube className="w-3 h-3 text-warning" />
                  <span className="text-xs text-foreground">{sample.period}</span>
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    'text-[10px]',
                    sample.status === 'Completed' && 'border-success/50 text-success',
                    sample.status === 'In Progress' && 'border-warning/50 text-warning',
                    sample.status === 'Pending' && 'border-muted-foreground/50 text-muted-foreground'
                  )}
                >
                  {sample.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Context Stats */}
        <div className="grid grid-cols-2 gap-2">
          <StatCard label="Total Nodes" value="28" />
          <StatCard label="Relationships" value="42" />
          <StatCard label="Pending Tests" value="7" />
          <StatCard label="Alerts" value="2" />
        </div>
      </GlassCardContent>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-2 rounded-lg bg-secondary/30 text-center">
      <p className="text-lg font-semibold text-foreground">{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}
