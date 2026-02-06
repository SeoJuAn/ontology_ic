'use client';

import { Sidebar } from '@/components/platform/sidebar';
import { Header } from '@/components/platform/header';
import { GlassCard, GlassCardHeader, GlassCardContent, GlassCardTitle } from '@/components/platform/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Database,
  Brain,
  Shield,
  Bell,
  Key,
  Server,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="pl-64 transition-all duration-300">
        <Header title="Settings" subtitle="Platform Configuration" />
        
        <div className="p-6 space-y-6">
          {/* API Configuration */}
          <GlassCard>
            <GlassCardHeader>
              <GlassCardTitle className="flex items-center gap-2">
                <Server className="w-4 h-4" />
                Backend API Configuration
              </GlassCardTitle>
              <Badge className="bg-success/20 text-success">
                <CheckCircle className="w-3 h-3 mr-1" />
                Connected
              </Badge>
            </GlassCardHeader>
            <GlassCardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    FastAPI Backend URL
                  </label>
                  <Input
                    defaultValue="http://localhost:8000"
                    className="bg-secondary border-border"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    API Version
                  </label>
                  <Input
                    defaultValue="v1"
                    className="bg-secondary border-border"
                  />
                </div>
              </div>
              
              <div className="p-3 rounded-lg bg-muted/30 border border-border">
                <p className="text-xs text-muted-foreground font-medium mb-2">
                  Expected API Endpoints:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono text-muted-foreground">
                  <span>GET /api/v1/ontology/graph</span>
                  <span>POST /api/v1/rcm/structure</span>
                  <span>GET /api/v1/rcm</span>
                  <span>POST /api/v1/agent/chat</span>
                  <span>GET /api/v1/samples</span>
                  <span>POST /api/v1/evidence/analyze</span>
                </div>
              </div>
            </GlassCardContent>
          </GlassCard>

          {/* Database Configuration */}
          <GlassCard>
            <GlassCardHeader>
              <GlassCardTitle className="flex items-center gap-2">
                <Database className="w-4 h-4" />
                Graph Database (Neo4j)
              </GlassCardTitle>
              <Badge variant="outline" className="border-warning/50 text-warning">
                <AlertCircle className="w-3 h-3 mr-1" />
                Not Connected
              </Badge>
            </GlassCardHeader>
            <GlassCardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Neo4j URI
                  </label>
                  <Input
                    placeholder="bolt://localhost:7687"
                    className="bg-secondary border-border"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Database Name
                  </label>
                  <Input
                    placeholder="onto-control"
                    className="bg-secondary border-border"
                  />
                </div>
              </div>
              <Button variant="outline" className="w-full bg-transparent">
                Test Connection
              </Button>
            </GlassCardContent>
          </GlassCard>

          {/* AI Configuration */}
          <GlassCard>
            <GlassCardHeader>
              <GlassCardTitle className="flex items-center gap-2">
                <Brain className="w-4 h-4" />
                AI / LLM Configuration
              </GlassCardTitle>
            </GlassCardHeader>
            <GlassCardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  OpenAI API Key
                </label>
                <Input
                  type="password"
                  placeholder="sk-..."
                  className="bg-secondary border-border"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Enable AI RCM Structuring
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Use LLM to parse natural language into ontology
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Enable Evidence Analysis
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Automatically analyze uploaded documents
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Enable Anomaly Detection
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Detect control gaps and inconsistencies
                  </p>
                </div>
                <Switch />
              </div>
            </GlassCardContent>
          </GlassCard>

          {/* Ontology Schema */}
          <GlassCard>
            <GlassCardHeader>
              <GlassCardTitle className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Ontology Schema
              </GlassCardTitle>
            </GlassCardHeader>
            <GlassCardContent>
              <div className="p-4 rounded-lg bg-secondary/30 font-mono text-xs text-muted-foreground overflow-x-auto">
                <pre>{`// Node Types
Process, Risk, RCM, Control, Sample, Evidence, Person, TestResult

// Relationship Types
HAS_RISK: Process -> Risk
OWNS_RCM: Process -> RCM
MITIGATED_BY: Risk -> Control
TESTS_CONTROL: RCM -> Control
REQUIRES_SAMPLE: RCM -> Sample
ASSIGNED_TO: RCM -> Person
EVIDENCED_BY: Sample -> Evidence
HAS_RESULT: Sample -> TestResult
UPLOADED_BY: Evidence -> Person
VALIDATES: Evidence -> Control
PERFORMED_BY: Control -> Person`}</pre>
              </div>
              
              <div className="mt-4 flex gap-3">
                <Button variant="outline" className="flex-1 bg-transparent">
                  Export Schema
                </Button>
                <Button variant="outline" className="flex-1 bg-transparent">
                  Import Schema
                </Button>
              </div>
            </GlassCardContent>
          </GlassCard>

          {/* Notifications */}
          <GlassCard>
            <GlassCardHeader>
              <GlassCardTitle className="flex items-center gap-2">
                <Bell className="w-4 h-4" />
                Notifications
              </GlassCardTitle>
            </GlassCardHeader>
            <GlassCardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Test Due Date Reminders
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Notify when tests are approaching deadline
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Evidence Upload Alerts
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Notify when new evidence is uploaded
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Anomaly Detection Alerts
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Notify when control gaps are detected
                  </p>
                </div>
                <Switch />
              </div>
            </GlassCardContent>
          </GlassCard>

          {/* Save Button */}
          <div className="flex justify-end gap-3">
            <Button variant="outline">Reset to Defaults</Button>
            <Button>Save Changes</Button>
          </div>
        </div>
      </main>
    </div>
  );
}
