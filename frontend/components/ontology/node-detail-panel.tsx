"use client";

import type { GraphNode, Process, Risk, RCM, Control, Sample, Evidence, Person, TestResult } from "@/lib/ontology-types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, ExternalLink, Calendar, User, FileText, AlertTriangle, Shield, TestTube } from "lucide-react";
import { cn } from "@/lib/utils";
import { nodeColors } from "@/lib/demo-data";

interface NodeDetailPanelProps {
  node: GraphNode;
  onClose: () => void;
}

export function NodeDetailPanel({ node, onClose }: NodeDetailPanelProps) {
  const color = nodeColors[node.type] || "#888";

  const renderContent = () => {
    switch (node.type) {
      case "Process":
        return <ProcessDetail data={node.data as Process} />;
      case "Risk":
        return <RiskDetail data={node.data as Risk} />;
      case "RCM":
        return <RCMDetail data={node.data as RCM} />;
      case "Control":
        return <ControlDetail data={node.data as Control} />;
      case "Sample":
        return <SampleDetail data={node.data as Sample} />;
      case "Evidence":
        return <EvidenceDetail data={node.data as Evidence} />;
      case "Person":
        return <PersonDetail data={node.data as Person} />;
      case "TestResult":
        return <TestResultDetail data={node.data as TestResult} />;
      case "Pattern":
        return <PatternDetail data={node.data} />;
      case "CheckPoint":
        return <CheckPointDetail data={node.data} />;
      case "EvidenceType":
        return <EvidenceTypeDetail data={node.data} />;
      default:
        return <div>Unknown node type</div>;
    }
  };

  return (
    <div className="h-full flex flex-col glass-elevated rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-3 h-3 rounded-full"
            style={{ 
              backgroundColor: color,
              boxShadow: `0 0 10px ${color}60`,
            }}
          />
          <h3 className="text-sm font-semibold text-foreground">{node.type}</h3>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-foreground rounded-lg"
          onClick={onClose}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5">
        {renderContent()}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-white/5">
        <Button className="w-full glass-interactive rounded-lg text-sm" variant="ghost">
          <ExternalLink className="w-4 h-4 mr-2" />
          View Full Details
        </Button>
      </div>
    </div>
  );
}

function ProcessDetail({ data }: { data: Process }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground">{data.name}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{data.description}</p>

      <div className="space-y-3 pt-2">
        <DetailRow icon={User} label="Owner" value={data.owner} />
        <DetailRow icon={Shield} label="Department" value={data.department} />
        <DetailRow
          icon={Calendar}
          label="Last Updated"
          value={new Date(data.updatedAt).toLocaleDateString("ko-KR")}
        />
      </div>
    </div>
  );
}

function RiskDetail({ data }: { data: Risk }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">{data.description}</p>

      <div className="flex gap-2 flex-wrap">
        <Badge className="bg-rose-500/10 text-rose-400 border-rose-500/20">
          {data.category}
        </Badge>
        <Badge
          className={cn(
            data.likelihood === "High" && "bg-rose-500/10 text-rose-400",
            data.likelihood === "Medium" && "bg-amber-500/10 text-amber-400",
            data.likelihood === "Low" && "bg-emerald-500/10 text-emerald-400"
          )}
        >
          Likelihood: {data.likelihood}
        </Badge>
        <Badge
          className={cn(
            data.impact === "High" && "bg-rose-500/10 text-rose-400",
            data.impact === "Medium" && "bg-amber-500/10 text-amber-400",
            data.impact === "Low" && "bg-emerald-500/10 text-emerald-400"
          )}
        >
          Impact: {data.impact}
        </Badge>
      </div>

      <div className="space-y-3 pt-2">
        <DetailRow icon={AlertTriangle} label="Risk ID" value={data.id} />
        <DetailRow
          icon={Calendar}
          label="Created"
          value={new Date(data.createdAt).toLocaleDateString("ko-KR")}
        />
      </div>
    </div>
  );
}

function RCMDetail({ data }: { data: RCM }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Badge className="bg-primary/10 text-primary">{data.rcmId}</Badge>
        <Badge
          className={cn(
            data.status === "Active" && "bg-emerald-500/10 text-emerald-400",
            data.status === "Draft" && "bg-slate-500/10 text-slate-400",
            data.status === "Under Review" && "bg-amber-500/10 text-amber-400"
          )}
        >
          {data.status}
        </Badge>
      </div>

      <p className="text-sm text-foreground leading-relaxed">{data.objective}</p>

      <div className="grid grid-cols-2 gap-2">
        <div className="p-3 rounded-lg glass-panel">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Frequency</p>
          <p className="text-sm font-medium text-foreground mt-1">{data.frequency}</p>
        </div>
        <div className="p-3 rounded-lg glass-panel">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Control Type</p>
          <p className="text-sm font-medium text-foreground mt-1">{data.controlType}</p>
        </div>
        <div className="p-3 rounded-lg glass-panel col-span-2">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Automation</p>
          <p className="text-sm font-medium text-foreground mt-1">{data.automationLevel}</p>
        </div>
      </div>
    </div>
  );
}

function ControlDetail({ data }: { data: Control }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">{data.description}</p>

      <div className="flex gap-2 flex-wrap">
        <Badge className="bg-white/5">{data.nature}</Badge>
        <Badge className="bg-white/5">{data.automationLevel}</Badge>
      </div>

      <div className="space-y-3 pt-2">
        <DetailRow icon={User} label="Performed By" value={data.performedBy} />
        <DetailRow
          icon={Calendar}
          label="Created"
          value={new Date(data.createdAt).toLocaleDateString("ko-KR")}
        />
      </div>
    </div>
  );
}

function SampleDetail({ data }: { data: Sample }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Badge className="bg-amber-500/10 text-amber-400">{data.period}</Badge>
        <Badge
          className={cn(
            data.status === "Completed" && "bg-emerald-500/10 text-emerald-400",
            data.status === "In Progress" && "bg-amber-500/10 text-amber-400",
            data.status === "Pending" && "bg-slate-500/10 text-slate-400"
          )}
        >
          {data.status}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="p-3 rounded-lg glass-panel">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Sample Size</p>
          <p className="text-sm font-medium text-foreground mt-1">{data.sampleSize}</p>
        </div>
        <div className="p-3 rounded-lg glass-panel">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Method</p>
          <p className="text-sm font-medium text-foreground mt-1">{data.selectionMethod}</p>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <DetailRow icon={Calendar} label="Due Date" value={data.dueDate} />
      </div>
    </div>
  );
}

function EvidenceDetail({ data }: { data: Evidence }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <FileText className="w-5 h-5 text-primary" />
        <span className="text-sm font-medium text-foreground truncate">
          {data.fileName}
        </span>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Badge className="bg-white/5">{data.fileType}</Badge>
        <Badge
          className={cn(
            data.status === "Approved" && "bg-emerald-500/10 text-emerald-400",
            data.status === "Pending Review" && "bg-amber-500/10 text-amber-400",
            data.status === "Rejected" && "bg-rose-500/10 text-rose-400"
          )}
        >
          {data.status}
        </Badge>
      </div>

      {data.aiAnalysis && (
        <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
          <p className="text-[10px] text-primary font-semibold uppercase tracking-wider mb-1">
            AI Analysis
          </p>
          <p className="text-sm text-foreground">{data.aiAnalysis}</p>
        </div>
      )}

      <div className="space-y-3 pt-2">
        <DetailRow icon={User} label="Uploaded By" value={data.uploadedBy} />
        <DetailRow
          icon={Calendar}
          label="Upload Date"
          value={new Date(data.uploadDate).toLocaleDateString("ko-KR")}
        />
      </div>
    </div>
  );
}

function PersonDetail({ data }: { data: Person }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground">{data.name}</h3>

      <Badge className="bg-primary/10 text-primary">{data.role}</Badge>

      <div className="space-y-3 pt-2">
        <DetailRow icon={User} label="Email" value={data.email} />
        <DetailRow icon={Shield} label="Department" value={data.department} />
      </div>
    </div>
  );
}

function TestResultDetail({ data }: { data: TestResult }) {
  return (
    <div className="space-y-4">
      <Badge
        className={cn(
          "text-lg py-1.5 px-4",
          data.result === "Pass" && "bg-emerald-500/10 text-emerald-400",
          data.result === "Fail" && "bg-rose-500/10 text-rose-400",
          data.result === "Partial" && "bg-amber-500/10 text-amber-400"
        )}
      >
        {data.result}
      </Badge>

      {data.findings && (
        <div className="p-3 rounded-lg glass-panel">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Findings</p>
          <p className="text-sm text-foreground">{data.findings}</p>
        </div>
      )}

      <div className="space-y-3 pt-2">
        <DetailRow icon={TestTube} label="Tested By" value={data.testerId} />
        <DetailRow
          icon={Calendar}
          label="Test Date"
          value={new Date(data.testedDate).toLocaleDateString("ko-KR")}
        />
        {data.reviewerId && (
          <DetailRow icon={User} label="Reviewed By" value={data.reviewerId} />
        )}
      </div>
    </div>
  );
}

function PatternDetail({ data }: { data: Record<string, unknown> }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground">{String(data.name || data.patternId || "Pattern")}</h3>
      {data.name_ko && (
        <p className="text-sm text-muted-foreground">{String(data.name_ko)}</p>
      )}
      
      <div className="space-y-3 pt-2">
        <DetailRow icon={Shield} label="Pattern ID" value={String(data.patternId || data.id || "-")} />
        {data.description && (
          <DetailRow icon={FileText} label="Description" value={String(data.description)} />
        )}
      </div>
    </div>
  );
}

function CheckPointDetail({ data }: { data: Record<string, unknown> }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground">{String(data.name || "CheckPoint")}</h3>
      {data.description && (
        <p className="text-sm text-muted-foreground leading-relaxed">{String(data.description)}</p>
      )}

      <div className="flex gap-2 flex-wrap">
        {data.method && (
          <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20">
            {String(data.method)}
          </Badge>
        )}
        {data.status && (
          <Badge className={cn(
            data.status === "passed" && "bg-emerald-500/10 text-emerald-400",
            data.status === "failed" && "bg-rose-500/10 text-rose-400",
            data.status === "pending" && "bg-slate-500/10 text-slate-400"
          )}>
            {String(data.status)}
          </Badge>
        )}
      </div>

      <div className="space-y-3 pt-2">
        {data.passCriteria && (
          <DetailRow icon={Shield} label="Pass Criteria" value={String(data.passCriteria)} />
        )}
      </div>
    </div>
  );
}

function EvidenceTypeDetail({ data }: { data: Record<string, unknown> }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground">{String(data.name || "Evidence Type")}</h3>
      {data.description && (
        <p className="text-sm text-muted-foreground leading-relaxed">{String(data.description)}</p>
      )}

      <div className="flex gap-2 flex-wrap">
        {data.isRequired !== undefined && (
          <Badge className={data.isRequired ? "bg-rose-500/10 text-rose-400" : "bg-slate-500/10 text-slate-400"}>
            {data.isRequired ? "Required" : "Optional"}
          </Badge>
        )}
      </div>
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof User;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="p-1.5 rounded-md bg-white/5">
        <Icon className="w-3.5 h-3.5 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
        <p className="text-sm text-foreground truncate">{value}</p>
      </div>
    </div>
  );
}
