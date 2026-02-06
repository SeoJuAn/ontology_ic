"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/platform/sidebar";
import { Header } from "@/components/platform/header";
import { DigitalRain } from "@/components/platform/digital-rain";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  GlassCard,
  GlassCardHeader,
  GlassCardContent,
  GlassCardTitle,
} from "@/components/platform/glass-card";
import { Plus, Network, FileText, Loader2, Search, ChevronRight, RefreshCw, Trash2 } from "lucide-react";
import { rcmAPI, type RCMListItem } from "@/lib/api";
import { cn } from "@/lib/utils";

export default function RCMPage() {
  const router = useRouter();
  const [selectedRCM, setSelectedRCM] = useState<RCMListItem | null>(null);
  const [rcms, setRcms] = useState<RCMListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Load RCMs from database
  const loadRCMs = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await rcmAPI.list();
      setRcms(data);
    } catch (err) {
      console.error("Failed to load RCMs:", err);
      setError(err instanceof Error ? err.message : "Failed to load RCMs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRCMs();
  }, []);

  // Filter RCMs by search
  const filteredRCMs = rcms.filter(
    (rcm) =>
      rcm.id.toLowerCase().includes(search.toLowerCase()) ||
      rcm.name.toLowerCase().includes(search.toLowerCase()) ||
      (rcm.description || "").toLowerCase().includes(search.toLowerCase()) ||
      (rcm.process_name || "").toLowerCase().includes(search.toLowerCase())
  );

  // Stats
  const activeCount = rcms.filter((r) => r.status === "active").length;
  const draftCount = rcms.filter((r) => r.status === "draft").length;
  const totalCount = rcms.length;

  // Delete RCM
  const handleDelete = async (rcmId: string) => {
    if (!confirm(`Are you sure you want to delete ${rcmId}?`)) return;
    
    try {
      await rcmAPI.delete(rcmId);
      setRcms((prev) => prev.filter((r) => r.id !== rcmId));
      if (selectedRCM?.id === rcmId) {
        setSelectedRCM(null);
      }
    } catch (err) {
      console.error("Failed to delete RCM:", err);
      alert("Failed to delete RCM");
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Effect - only in dark mode */}
      <div className="dark:block hidden">
        <DigitalRain />
      </div>

      <Sidebar />
      <main className="pl-[240px] transition-[padding] duration-200 relative z-10">
        <Header
          title="RCM Manager"
          subtitle="Risk Control Matrix Management"
        />

        <div className="p-6 max-w-[1600px]">
          {/* Stats Bar */}
          <div className="glass-panel rounded-lg px-4 py-3 mb-4 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Network className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin inline" />
                  ) : (
                    `${totalCount} RCMs`
                  )}
                </span>
              </div>
              <div className="w-px h-4 bg-border" />
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-success border-success/30 text-xs">
                  {activeCount} Active
                </Badge>
                <Badge variant="outline" className="text-muted-foreground border-border text-xs">
                  {draftCount} Draft
                </Badge>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button 
                variant="outline"
                size="sm" 
                className="gap-1.5"
                onClick={loadRCMs}
                disabled={loading}
              >
                <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
                Refresh
              </Button>
              <Button 
                size="sm" 
                className="gap-1.5"
                onClick={() => router.push("/rcm/new")}
              >
                <Plus className="w-3.5 h-3.5" />
                New RCM
              </Button>
            </div>
          </div>

          {/* Error display */}
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* RCM List */}
            <div className="lg:col-span-1">
              <GlassCard className="h-[calc(100vh-14rem)]">
                <GlassCardHeader>
                  <GlassCardTitle>RCM List</GlassCardTitle>
                </GlassCardHeader>

                <div className="px-4 pb-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <Input
                      placeholder="Search RCM..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-9 h-8 text-sm bg-secondary/50 border-border"
                    />
                  </div>
                </div>

                <div className="overflow-y-auto flex-1 max-h-[calc(100%-7rem)]">
                  {loading ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : filteredRCMs.length === 0 ? (
                    <div className="text-center py-12">
                      <FileText className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">No RCMs found</p>
                      <p className="text-xs text-muted-foreground mt-1">Create one to get started</p>
                    </div>
                  ) : (
                    filteredRCMs.map((rcm) => (
                      <button
                        key={rcm.id}
                        onClick={() => setSelectedRCM(rcm)}
                        className={cn(
                          "w-full flex items-start gap-3 p-3 text-left transition-colors",
                          "border-b border-border hover:bg-accent/30",
                          selectedRCM?.id === rcm.id && "bg-accent/50"
                        )}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-foreground">
                              {rcm.id}
                            </span>
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[10px] px-1.5 py-0",
                                rcm.status === "active" && "border-chart-2/50 text-chart-2",
                                rcm.status === "draft" && "border-muted-foreground/50 text-muted-foreground"
                              )}
                            >
                              {rcm.status}
                            </Badge>
                          </div>

                          <p className="text-xs font-medium text-foreground/80 mb-1">
                            {rcm.name}
                          </p>
                          
                          {rcm.process_name && (
                            <p className="text-xs text-muted-foreground">
                              {rcm.process_name}
                            </p>
                          )}

                          <div className="flex items-center gap-1.5 mt-2">
                            {rcm.frequency && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                {rcm.frequency}
                              </Badge>
                            )}
                            {rcm.control_type && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                {rcm.control_type}
                              </Badge>
                            )}
                            {rcm.pattern_name && (
                              <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-primary border-primary/30">
                                {rcm.pattern_name}
                              </Badge>
                            )}
                          </div>
                        </div>

                        <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
                      </button>
                    ))
                  )}
                </div>
              </GlassCard>
            </div>

            {/* RCM Detail */}
            <div className="lg:col-span-2">
              {selectedRCM ? (
                <GlassCard className="h-[calc(100vh-14rem)] overflow-y-auto">
                  <GlassCardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <GlassCardTitle>{selectedRCM.id}</GlassCardTitle>
                      <p className="text-sm text-muted-foreground mt-1">{selectedRCM.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/ontology?focus=rcm-${selectedRCM.id}`)}
                        className="gap-1.5"
                      >
                        <Network className="w-3.5 h-3.5" />
                        View in Graph
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(selectedRCM.id)}
                        className="gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </Button>
                    </div>
                  </GlassCardHeader>
                  <GlassCardContent className="space-y-6">
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs text-muted-foreground">Status</label>
                        <p className="text-sm font-medium capitalize">{selectedRCM.status}</p>
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground">Pattern</label>
                        <p className="text-sm font-medium">{selectedRCM.pattern_name || "N/A"}</p>
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground">Process</label>
                        <p className="text-sm font-medium">{selectedRCM.process_name || "N/A"}</p>
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground">Department</label>
                        <p className="text-sm font-medium">{selectedRCM.department || "N/A"}</p>
                      </div>
                    </div>

                    {/* Control Info */}
                    <div>
                      <h3 className="text-sm font-semibold mb-2">Control Details</h3>
                      <div className="grid grid-cols-3 gap-4 mb-3">
                        <div>
                          <label className="text-xs text-muted-foreground">Type</label>
                          <p className="text-sm font-medium capitalize">{selectedRCM.control_type || "N/A"}</p>
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground">Frequency</label>
                          <p className="text-sm font-medium capitalize">{selectedRCM.frequency || "N/A"}</p>
                        </div>
                        <div>
                          <label className="text-xs text-muted-foreground">Automation</label>
                          <p className="text-sm font-medium capitalize">{selectedRCM.automation_level || "N/A"}</p>
                        </div>
                      </div>
                      {selectedRCM.description && (
                        <div className="p-3 rounded-lg bg-secondary/30 text-sm">
                          {selectedRCM.description}
                        </div>
                      )}
                    </div>

                    {/* Risk Info */}
                    {selectedRCM.risk_description && (
                      <div>
                        <h3 className="text-sm font-semibold mb-2">Risk</h3>
                        <div className="flex items-center gap-2 mb-2">
                          {selectedRCM.risk_category && (
                            <Badge variant="outline">{selectedRCM.risk_category}</Badge>
                          )}
                          {selectedRCM.risk_level && (
                            <Badge 
                              variant="outline"
                              className={cn(
                                selectedRCM.risk_level === "high" && "border-destructive/50 text-destructive",
                                selectedRCM.risk_level === "medium" && "border-yellow-500/50 text-yellow-500",
                                selectedRCM.risk_level === "low" && "border-green-500/50 text-green-500"
                              )}
                            >
                              {selectedRCM.risk_level}
                            </Badge>
                          )}
                        </div>
                        <div className="p-3 rounded-lg bg-secondary/30 text-sm">
                          {selectedRCM.risk_description}
                        </div>
                      </div>
                    )}

                    {/* Checkpoints */}
                    {selectedRCM.checkpoints && selectedRCM.checkpoints.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold mb-2">
                          Checkpoints ({selectedRCM.checkpoints.length})
                        </h3>
                        <div className="space-y-2">
                          {selectedRCM.checkpoints.map((cp) => (
                            <div
                              key={cp.id}
                              className="p-3 rounded-lg bg-secondary/30 flex items-center gap-3"
                            >
                              <div className="w-2 h-2 rounded-full bg-cyan-500" />
                              <div className="flex-1">
                                <p className="text-sm font-medium">{cp.name}</p>
                                <p className="text-xs text-muted-foreground">{cp.check_method}</p>
                              </div>
                              <Badge variant="outline" className="text-[10px]">
                                {cp.is_enabled ? "Enabled" : "Disabled"}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Evidence */}
                    {selectedRCM.required_evidences && selectedRCM.required_evidences.length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold mb-2">
                          Required Evidence ({selectedRCM.required_evidences.length})
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedRCM.required_evidences.map((ev) => (
                            <Badge
                              key={ev.id}
                              variant="outline"
                              className={cn(
                                "text-xs",
                                ev.is_required && "border-amber-500/50 text-amber-500"
                              )}
                            >
                              {ev.name}
                              {ev.is_required && " *"}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Metadata */}
                    <div className="pt-4 border-t border-border">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Owner: {selectedRCM.owner || "N/A"}</span>
                        {selectedRCM.created_at && (
                          <span>Created: {new Date(selectedRCM.created_at).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                  </GlassCardContent>
                </GlassCard>
              ) : (
                <div className="h-[calc(100vh-14rem)] flex items-center justify-center rounded-lg glass-panel">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary/50 flex items-center justify-center">
                      <FileText className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Select an RCM to view details
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Or click &quot;+ New RCM&quot; to create one
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
