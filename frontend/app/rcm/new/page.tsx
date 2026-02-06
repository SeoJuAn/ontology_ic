"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/platform/sidebar";
import { Header } from "@/components/platform/header";
import { DigitalRain } from "@/components/platform/digital-rain";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  GlassCard,
  GlassCardHeader,
  GlassCardContent,
  GlassCardTitle,
} from "@/components/platform/glass-card";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Loader2,
  Check,
  Network,
  Save,
  RotateCcw,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  X,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  rcmAPI,
  patternsAPI,
  type RCMStructureResult,
  type Pattern,
  type PatternListItem,
  type EvidenceType,
  type RCMSaveRequest,
} from "@/lib/api";

// Node color mapping
const NODE_COLORS: Record<string, string> = {
  Process: "#6366f1",
  Risk: "#f43f5e",
  Control: "#10b981",
  Pattern: "#8b5cf6",
  CheckPoint: "#06b6d4",
  EvidenceType: "#f59e0b",
};

// Example scenarios for each pattern
const SCENARIO_TEMPLATES = [
  {
    id: "P-001",
    pattern: "N-Way Matching",
    patternKo: "N-Way 매칭",
    tags: ["구매", "AP", "3-Way", "매칭"],
    color: "#8b5cf6",
    scenario: `[프로세스] 구매 및 외상매입금(AP) 프로세스
[리스크] 구매주문서, 입고증, 송장 간 불일치로 인한 부적절한 지급 또는 허위 지급 발생 위험
[통제활동] AP 담당자는 매일 ERP 시스템에서 3-Way 매칭 보고서를 실행하여 구매주문서(PO), 입고증(GR), 송장(Invoice) 간 금액과 수량을 대조합니다. 5% 이상 차이가 발생하는 건에 대해서는 구매팀과 협의하여 원인을 파악하고, 모든 차이 해소 후 지급을 승인합니다.
[증빙] 3-Way 매칭 보고서, 차이 해소 기록, 지급 승인 문서
[담당자] AP팀 김재무
[빈도] 일별`,
  },
  {
    id: "P-002",
    pattern: "Approval/Authorization",
    patternKo: "승인/권한 검토",
    tags: ["승인", "결재", "권한", "지출"],
    color: "#10b981",
    scenario: `[프로세스] 지출 결의 및 승인 프로세스
[리스크] 승인 권한 없는 자에 의한 부적절한 지출 승인 또는 승인 한도 초과 지출 발생 위험
[통제활동] 재무팀장은 월별로 ERP 시스템의 지출 승인 내역을 검토합니다. 승인자의 직급별 승인 한도(과장 1천만원, 부장 5천만원, 임원 1억원) 준수 여부를 확인하고, 한도 초과 승인 건이나 권한 없는 자의 승인 건을 식별합니다. 예외 사항 발견 시 해당 부서장에게 통보하고 시정 조치합니다.
[증빙] 승인 권한 매트릭스, 지출 승인 내역 보고서, 예외 사항 보고서
[담당자] 재무팀 이승인
[빈도] 월별`,
  },
  {
    id: "P-003",
    pattern: "Period Cutoff",
    patternKo: "기간 귀속 검토",
    tags: ["마감", "귀속", "매출", "비용"],
    color: "#f43f5e",
    scenario: `[프로세스] 월말 결산 및 매출 인식 프로세스
[리스크] 매출 또는 비용이 잘못된 회계기간에 인식되어 재무제표 왜곡 발생 위험
[통제활동] 회계팀 담당자는 월말 마감 시 출하일 기준으로 매출 귀속을 검토합니다. 마감일 전후 5일간의 출하 내역과 매출 인식 내역을 대조하여 출하일과 매출 인식일이 일치하는지 확인합니다. 기간 귀속이 잘못된 거래는 수정 분개를 통해 조정하고, 조정 내역은 팀장 승인을 받습니다.
[증빙] 출하 내역서, 매출 인식 보고서, 기간 귀속 검토 체크리스트, 수정 분개 승인 문서
[담당자] 회계팀 박마감
[빈도] 월별`,
  },
  {
    id: "P-004",
    pattern: "System Automated Control",
    patternKo: "시스템 자동 통제",
    tags: ["자동화", "시스템", "IT", "검증"],
    color: "#06b6d4",
    scenario: `[프로세스] 주문 입력 및 여신 관리 프로세스
[리스크] 여신 한도 초과 고객에 대한 주문 승인으로 대손 발생 위험
[통제활동] ERP 시스템은 주문 입력 시 자동으로 고객의 여신 한도와 현재 미수금 잔액을 확인합니다. 여신 한도를 초과하는 주문은 시스템에서 자동 차단되며, 영업팀장의 추가 승인 없이는 진행할 수 없습니다. IT팀은 분기별로 여신 한도 검증 로직이 정상 작동하는지 테스트를 수행합니다.
[증빙] 시스템 설정 문서, 여신 한도 초과 차단 로그, 분기별 IT 테스트 결과 보고서
[담당자] IT팀 최시스템
[빈도] 실시간(시스템) / 분기별(검증)`,
  },
  {
    id: "P-005",
    pattern: "Analytical Review",
    patternKo: "분석적 검토",
    tags: ["분석", "추세", "비율", "예산"],
    color: "#f59e0b",
    scenario: `[프로세스] 월별 실적 분석 및 보고 프로세스
[리스크] 비정상적인 거래나 오류가 적시에 발견되지 않아 재무제표 왜곡 위험
[통제활동] 경영기획팀 담당자는 매월 전월 대비, 전년 동월 대비 주요 계정(매출, 매출원가, 판관비) 변동을 분석합니다. 10% 이상 변동이 있는 항목에 대해서는 해당 부서에 원인 소명을 요청하고, 분석 결과를 경영진 보고서에 포함합니다. 비정상적 변동으로 판단되는 경우 회계팀에 검토를 요청합니다.
[증빙] 월별 실적 분석 보고서, 변동 원인 소명서, 경영진 보고 자료
[담당자] 경영기획팀 정분석
[빈도] 월별`,
  },
  {
    id: "P-006",
    pattern: "Access Control Review",
    patternKo: "접근 권한 검토",
    tags: ["접근권한", "계정", "보안", "IT"],
    color: "#ec4899",
    scenario: `[프로세스] IT 시스템 접근 권한 관리 프로세스
[리스크] 부적절한 시스템 접근 권한으로 인한 데이터 무단 접근, 변경 또는 삭제 위험
[통제활동] IT보안팀은 분기별로 ERP, 회계시스템, 인사시스템의 사용자 접근 권한을 검토합니다. 퇴직자 계정, 휴직자 계정, 직무와 무관한 권한 보유자를 식별하고, 각 부서장에게 권한의 적정성을 확인받습니다. 부적절한 권한은 즉시 회수하고, 검토 결과는 정보보호책임자(CISO)에게 보고합니다.
[증빙] 사용자 권한 목록, 권한 검토 체크리스트, 부서장 확인서, 권한 변경 이력
[담당자] IT보안팀 한보안
[빈도] 분기별`,
  },
  {
    id: "P-007",
    pattern: "Account Reconciliation",
    patternKo: "계정 조정",
    tags: ["조정", "대사", "은행", "잔액"],
    color: "#14b8a6",
    scenario: `[프로세스] 은행 계정 조정 프로세스
[리스크] 은행 잔액과 장부 잔액의 불일치로 인한 현금 횡령 또는 오류 미발견 위험
[통제활동] 자금팀 담당자는 매월 초 전월 말 기준으로 모든 은행 계좌에 대한 은행 조정을 수행합니다. 은행 잔액증명서와 ERP 장부 잔액을 대조하고, 미결제 수표, 입금 중 항목 등 조정 항목을 식별하여 조정표를 작성합니다. 30일 이상 경과한 조정 항목은 원인을 파악하고 해소 계획을 수립합니다. 완료된 조정표는 자금팀장의 검토 및 승인을 받습니다.
[증빙] 은행 잔액증명서, 계정 조정표, 미결 항목 분석서, 팀장 승인 문서
[담당자] 자금팀 오조정
[빈도] 월별`,
  },
];

type Step = "input" | "analyzing" | "review" | "saving" | "saved";

interface CheckpointState {
  id?: string;
  pattern_checkpoint_id?: string;
  name: string;
  name_ko?: string;
  description?: string;
  check_method: string;
  target_field?: string;
  pass_criteria?: string;
  is_enabled: boolean;
  parameters?: Record<string, unknown>;
}

interface EvidenceState {
  evidence_type_id?: string;
  name: string;
  description?: string;
  is_required: boolean;
}

export default function NewRCMPage() {
  const router = useRouter();
  
  // Step management
  const [step, setStep] = useState<Step>("input");
  const [error, setError] = useState<string | null>(null);
  
  // Input state
  const [naturalInput, setNaturalInput] = useState("");
  
  // Analysis result
  const [structureResult, setStructureResult] = useState<RCMStructureResult | null>(null);
  
  // Pattern library
  const [patterns, setPatterns] = useState<PatternListItem[]>([]);
  const [evidenceTypes, setEvidenceTypes] = useState<EvidenceType[]>([]);
  const [loadingPatterns, setLoadingPatterns] = useState(true);
  
  // Editable form state
  const [formState, setFormState] = useState({
    name: "",
    description: "",
    objective: "",
    control_type: "",
    frequency: "",
    automation_level: "",
    pattern_id: "",
    process_name: "",
    risk_description: "",
    risk_category: "",
    risk_level: "",
    department: "",
    owner: "",
  });
  const [checkpoints, setCheckpoints] = useState<CheckpointState[]>([]);
  const [evidences, setEvidences] = useState<EvidenceState[]>([]);
  
  // Saved RCM
  const [savedRCMId, setSavedRCMId] = useState<string | null>(null);
  
  // Expanded sections
  const [expandedSections, setExpandedSections] = useState({
    pattern: true,
    process: true,
    risk: true,
    control: true,
    checkpoints: true,
    evidence: true,
  });

  // Load patterns on mount
  useEffect(() => {
    const loadPatterns = async () => {
      try {
        const [patternsData, evidenceTypesData] = await Promise.all([
          patternsAPI.getPatterns(),
          patternsAPI.getEvidenceTypes(),
        ]);
        setPatterns(patternsData);
        setEvidenceTypes(evidenceTypesData);
      } catch (err) {
        console.error("Failed to load patterns:", err);
      } finally {
        setLoadingPatterns(false);
      }
    };
    loadPatterns();
  }, []);

  // Analyze input with LLM
  const handleAnalyze = async () => {
    if (!naturalInput.trim()) return;
    
    setStep("analyzing");
    setError(null);
    
    try {
      const result = await rcmAPI.structure(naturalInput.trim());
      setStructureResult(result);
      
      // Populate form state from result
      setFormState({
        name: result.control?.name || result.control?.description?.slice(0, 50) || "",
        description: result.control?.description || "",
        objective: "",
        control_type: result.control?.nature || "",
        frequency: result.control?.frequency || "",
        automation_level: result.control?.automationLevel || "",
        pattern_id: result.matchedPattern?.id || "",
        process_name: result.process?.name || "",
        risk_description: result.risk?.description || "",
        risk_category: result.risk?.category || "",
        risk_level: result.risk?.level || "",
        department: result.process?.department || "",
        owner: "",
      });
      
      setCheckpoints(result.checkpoints || []);
      setEvidences(
        (result.requiredEvidence || []).map((e) => ({
          evidence_type_id: e.evidence_type_id,
          name: e.name,
          description: e.description,
          is_required: e.is_required ?? true,
        }))
      );
      
      setStep("review");
    } catch (err) {
      console.error("Analysis failed:", err);
      setError(err instanceof Error ? err.message : "Failed to analyze input. Please try again.");
      setStep("input");
    }
  };

  // Handle pattern change - load new checkpoints
  const handlePatternChange = async (patternId: string) => {
    setFormState((prev) => ({ ...prev, pattern_id: patternId }));
    
    if (patternId) {
      try {
        const pattern = await patternsAPI.getPattern(patternId);
        setCheckpoints(
          pattern.checkpoints.map((cp) => ({
            pattern_checkpoint_id: cp.id,
            name: cp.name,
            name_ko: cp.name_ko,
            description: cp.description,
            check_method: cp.check_method,
            target_field: cp.target_field,
            pass_criteria: cp.pass_criteria,
            is_enabled: cp.is_default_enabled,
            parameters: {},
          }))
        );
      } catch (err) {
        console.error("Failed to load pattern:", err);
      }
    }
  };

  // Toggle section
  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  // Toggle checkpoint
  const toggleCheckpoint = (index: number) => {
    setCheckpoints((prev) =>
      prev.map((cp, i) =>
        i === index ? { ...cp, is_enabled: !cp.is_enabled } : cp
      )
    );
  };

  // Add custom checkpoint
  const addCheckpoint = () => {
    setCheckpoints((prev) => [
      ...prev,
      {
        name: "",
        description: "",
        check_method: "manual_review",
        is_enabled: true,
      },
    ]);
  };

  // Remove checkpoint
  const removeCheckpoint = (index: number) => {
    setCheckpoints((prev) => prev.filter((_, i) => i !== index));
  };

  // Add evidence
  const addEvidence = () => {
    setEvidences((prev) => [
      ...prev,
      { name: "", description: "", is_required: true },
    ]);
  };

  // Remove evidence
  const removeEvidence = (index: number) => {
    setEvidences((prev) => prev.filter((_, i) => i !== index));
  };

  // Save RCM
  const handleSave = async () => {
    setStep("saving");
    setError(null);
    
    try {
      const saveData: RCMSaveRequest = {
        name: formState.name || "Untitled RCM",
        description: formState.description,
        objective: formState.objective,
        control_type: formState.control_type,
        frequency: formState.frequency,
        automation_level: formState.automation_level,
        pattern_id: formState.pattern_id || undefined,
        process_name: formState.process_name,
        risk_description: formState.risk_description,
        risk_category: formState.risk_category,
        risk_level: formState.risk_level,
        department: formState.department,
        owner: formState.owner,
        checkpoints: checkpoints.filter((cp) => cp.is_enabled && cp.name),
        required_evidences: evidences.filter((ev) => ev.name),
        original_input: naturalInput,
        llm_analysis: structureResult as unknown as Record<string, unknown>,
      };
      
      const response = await rcmAPI.save(saveData);
      setSavedRCMId(response.rcmId);
      setStep("saved");
    } catch (err) {
      console.error("Save failed:", err);
      setError(err instanceof Error ? err.message : "Failed to save RCM. Please try again.");
      setStep("review");
    }
  };

  // Reset form
  const handleReset = () => {
    setNaturalInput("");
    setStructureResult(null);
    setFormState({
      name: "",
      description: "",
      objective: "",
      control_type: "",
      frequency: "",
      automation_level: "",
      pattern_id: "",
      process_name: "",
      risk_description: "",
      risk_category: "",
      risk_level: "",
      department: "",
      owner: "",
    });
    setCheckpoints([]);
    setEvidences([]);
    setSavedRCMId(null);
    setError(null);
    setStep("input");
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Effect */}
      <div className="dark:block hidden">
        <DigitalRain />
      </div>

      <Sidebar />
      <main className="pl-[240px] transition-[padding] duration-200 relative z-10">
        <Header
          title="New RCM"
          subtitle="Create a new Risk Control Matrix entry"
        />

        <div className="p-6 max-w-[1200px]">
          {/* Back button and Step indicator */}
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/rcm")}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to RCM List
            </Button>

            <div className="flex items-center gap-2 text-sm">
              <StepIndicator
                step={1}
                label="Input"
                active={step === "input"}
                completed={step !== "input"}
              />
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
              <StepIndicator
                step={2}
                label="Review & Edit"
                active={step === "review" || step === "analyzing"}
                completed={step === "saving" || step === "saved"}
              />
              <ArrowRight className="w-4 h-4 text-muted-foreground" />
              <StepIndicator
                step={3}
                label="Save"
                active={step === "saving" || step === "saved"}
                completed={step === "saved"}
              />
            </div>
          </div>

          {/* Error display */}
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          {/* Step 1: Input */}
          {step === "input" && (
            <GlassCard>
              <GlassCardHeader>
                <GlassCardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Describe your control
                </GlassCardTitle>
              </GlassCardHeader>
              <GlassCardContent className="space-y-4">
                {/* Scenario Template Buttons */}
                <div>
                  <Label className="text-sm font-medium mb-3 block">
                    Quick Start - 예시 시나리오 선택
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {SCENARIO_TEMPLATES.map((template) => (
                      <button
                        key={template.id}
                        onClick={() => setNaturalInput(template.scenario)}
                        className={cn(
                          "group relative px-3 py-2 rounded-lg border transition-all duration-200",
                          "hover:scale-[1.02] hover:shadow-lg",
                          "bg-secondary/30 border-border hover:border-primary/50"
                        )}
                        style={{
                          "--template-color": template.color,
                        } as React.CSSProperties}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: template.color }}
                          />
                          <span className="text-xs font-medium">{template.patternKo}</span>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {template.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-secondary/50 text-muted-foreground"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        {/* Hover tooltip */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded bg-popover border border-border text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                          {template.pattern}
                        </div>
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    클릭하면 해당 패턴의 예시 시나리오가 자동으로 입력됩니다
                  </p>
                </div>

                <div className="border-t border-border/50 pt-4">
                  <Label className="text-sm font-medium mb-2 block">
                    Natural language description
                  </Label>
                  <Textarea
                    placeholder="예: 매출채권 회수 프로세스에서 60일 초과 미수금에 대해 주간으로 담당자가 검토하고 후속조치를 수행하는 통제를 운영한다. 검토 결과는 미수금 Aging 보고서에 기록하며, 담당자 서명과 날짜가 포함되어야 한다."
                    value={naturalInput}
                    onChange={(e) => setNaturalInput(e.target.value)}
                    className="min-h-[180px] bg-secondary/50 border-border font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    위 예시를 선택하거나 직접 작성하세요. [프로세스], [리스크], [통제활동], [증빙], [담당자], [빈도] 형식으로 작성하면 더 정확한 분석이 가능합니다.
                  </p>
                </div>

                <div className="flex justify-end">
                  <Button
                    onClick={handleAnalyze}
                    disabled={!naturalInput.trim()}
                    className="gap-2"
                  >
                    <Network className="w-4 h-4" />
                    Analyze with AI
                  </Button>
                </div>
              </GlassCardContent>
            </GlassCard>
          )}

          {/* Analyzing state */}
          {step === "analyzing" && (
            <GlassCard>
              <GlassCardContent className="py-16">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 mx-auto mb-4 text-primary animate-spin" />
                  <h3 className="text-lg font-medium mb-2">Analyzing your input...</h3>
                  <p className="text-sm text-muted-foreground">
                    LLM is extracting entities, matching patterns, and generating checkpoints
                  </p>
                </div>
              </GlassCardContent>
            </GlassCard>
          )}

          {/* Step 2: Review & Edit */}
          {step === "review" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Left: Editable Form */}
              <div className="lg:col-span-2 space-y-4">
                {/* Pattern Section */}
                <CollapsibleSection
                  title="Matched Pattern"
                  icon={<div className="w-3 h-3 rounded-full" style={{ backgroundColor: NODE_COLORS.Pattern }} />}
                  expanded={expandedSections.pattern}
                  onToggle={() => toggleSection("pattern")}
                  badge={
                    structureResult?.matchedPattern && (
                      <Badge className="bg-primary/20 text-primary border-0 text-xs">
                        {((structureResult.matchedPattern.confidence || 0) * 100).toFixed(0)}% match
                      </Badge>
                    )
                  }
                >
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">Pattern</Label>
                      <Select
                        value={formState.pattern_id || "__none__"}
                        onValueChange={(v) => handlePatternChange(v === "__none__" ? "" : v)}
                      >
                        <SelectTrigger className="bg-secondary/50">
                          <SelectValue placeholder="Select a pattern..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">No Pattern</SelectItem>
                          {patterns.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.name} {p.name_ko && `(${p.name_ko})`}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {structureResult?.matchedPattern?.reasoning && (
                      <p className="text-xs text-muted-foreground">
                        {structureResult.matchedPattern.reasoning}
                      </p>
                    )}
                  </div>
                </CollapsibleSection>

                {/* Process Section */}
                <CollapsibleSection
                  title="Process"
                  icon={<div className="w-3 h-3 rounded-full" style={{ backgroundColor: NODE_COLORS.Process }} />}
                  expanded={expandedSections.process}
                  onToggle={() => toggleSection("process")}
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">Process Name</Label>
                      <Input
                        value={formState.process_name}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, process_name: e.target.value }))
                        }
                        className="bg-secondary/50"
                        placeholder="e.g., Accounts Receivable"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Department</Label>
                      <Input
                        value={formState.department}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, department: e.target.value }))
                        }
                        className="bg-secondary/50"
                        placeholder="e.g., Finance"
                      />
                    </div>
                  </div>
                </CollapsibleSection>

                {/* Risk Section */}
                <CollapsibleSection
                  title="Risk"
                  icon={<div className="w-3 h-3 rounded-full" style={{ backgroundColor: NODE_COLORS.Risk }} />}
                  expanded={expandedSections.risk}
                  onToggle={() => toggleSection("risk")}
                >
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">Risk Description</Label>
                      <Textarea
                        value={formState.risk_description}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, risk_description: e.target.value }))
                        }
                        className="bg-secondary/50 min-h-[80px]"
                        placeholder="Describe the risk this control mitigates..."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs text-muted-foreground">Category</Label>
                        <Select
                          value={formState.risk_category}
                          onValueChange={(v) =>
                            setFormState((prev) => ({ ...prev, risk_category: v }))
                          }
                        >
                          <SelectTrigger className="bg-secondary/50">
                            <SelectValue placeholder="Select..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Financial">Financial</SelectItem>
                            <SelectItem value="Operational">Operational</SelectItem>
                            <SelectItem value="Compliance">Compliance</SelectItem>
                            <SelectItem value="Strategic">Strategic</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Risk Level</Label>
                        <Select
                          value={formState.risk_level}
                          onValueChange={(v) =>
                            setFormState((prev) => ({ ...prev, risk_level: v }))
                          }
                        >
                          <SelectTrigger className="bg-secondary/50">
                            <SelectValue placeholder="Select..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="low">Low</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </CollapsibleSection>

                {/* Control Section */}
                <CollapsibleSection
                  title="Control"
                  icon={<div className="w-3 h-3 rounded-full" style={{ backgroundColor: NODE_COLORS.Control }} />}
                  expanded={expandedSections.control}
                  onToggle={() => toggleSection("control")}
                >
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">Control Name</Label>
                      <Input
                        value={formState.name}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, name: e.target.value }))
                        }
                        className="bg-secondary/50"
                        placeholder="e.g., AR Aging Review"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Description</Label>
                      <Textarea
                        value={formState.description}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, description: e.target.value }))
                        }
                        className="bg-secondary/50 min-h-[80px]"
                        placeholder="Describe the control activity..."
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <Label className="text-xs text-muted-foreground">Type</Label>
                        <Select
                          value={formState.control_type}
                          onValueChange={(v) =>
                            setFormState((prev) => ({ ...prev, control_type: v }))
                          }
                        >
                          <SelectTrigger className="bg-secondary/50">
                            <SelectValue placeholder="Select..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="preventive">Preventive</SelectItem>
                            <SelectItem value="detective">Detective</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Frequency</Label>
                        <Select
                          value={formState.frequency}
                          onValueChange={(v) =>
                            setFormState((prev) => ({ ...prev, frequency: v }))
                          }
                        >
                          <SelectTrigger className="bg-secondary/50">
                            <SelectValue placeholder="Select..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                            <SelectItem value="monthly">Monthly</SelectItem>
                            <SelectItem value="quarterly">Quarterly</SelectItem>
                            <SelectItem value="annually">Annually</SelectItem>
                            <SelectItem value="on_occurrence">On Occurrence</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Automation</Label>
                        <Select
                          value={formState.automation_level}
                          onValueChange={(v) =>
                            setFormState((prev) => ({ ...prev, automation_level: v }))
                          }
                        >
                          <SelectTrigger className="bg-secondary/50">
                            <SelectValue placeholder="Select..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="manual">Manual</SelectItem>
                            <SelectItem value="it_dependent">IT-Dependent</SelectItem>
                            <SelectItem value="automated">Automated</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Owner</Label>
                      <Input
                        value={formState.owner}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, owner: e.target.value }))
                        }
                        className="bg-secondary/50"
                        placeholder="e.g., John Smith"
                      />
                    </div>
                  </div>
                </CollapsibleSection>

                {/* CheckPoints Section */}
                <CollapsibleSection
                  title="CheckPoints"
                  icon={<div className="w-3 h-3 rounded-full" style={{ backgroundColor: NODE_COLORS.CheckPoint }} />}
                  expanded={expandedSections.checkpoints}
                  onToggle={() => toggleSection("checkpoints")}
                  badge={
                    <Badge variant="outline" className="text-xs">
                      {checkpoints.filter((cp) => cp.is_enabled).length} / {checkpoints.length} enabled
                    </Badge>
                  }
                >
                  <div className="space-y-2">
                    {checkpoints.map((cp, index) => (
                      <div
                        key={index}
                        className={cn(
                          "p-3 rounded-lg border transition-opacity",
                          cp.is_enabled
                            ? "bg-secondary/50 border-border"
                            : "bg-secondary/20 border-border/50 opacity-60"
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 flex-1">
                            <Switch
                              checked={cp.is_enabled}
                              onCheckedChange={() => toggleCheckpoint(index)}
                            />
                            <div className="flex-1">
                              <Input
                                value={cp.name}
                                onChange={(e) => {
                                  const newCheckpoints = [...checkpoints];
                                  newCheckpoints[index].name = e.target.value;
                                  setCheckpoints(newCheckpoints);
                                }}
                                className="bg-transparent border-0 p-0 h-auto text-sm font-medium focus-visible:ring-0"
                                placeholder="Checkpoint name"
                              />
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-[10px]">
                                  {cp.check_method}
                                </Badge>
                                {cp.pass_criteria && (
                                  <span className="text-xs text-muted-foreground truncate">
                                    Pass: {cp.pass_criteria}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                            onClick={() => removeCheckpoint(index)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={addCheckpoint}
                      className="w-full gap-2 mt-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Custom CheckPoint
                    </Button>
                  </div>
                </CollapsibleSection>

                {/* Evidence Section */}
                <CollapsibleSection
                  title="Required Evidence"
                  icon={<div className="w-3 h-3 rounded-full" style={{ backgroundColor: NODE_COLORS.EvidenceType }} />}
                  expanded={expandedSections.evidence}
                  onToggle={() => toggleSection("evidence")}
                  badge={
                    <Badge variant="outline" className="text-xs">
                      {evidences.length} types
                    </Badge>
                  }
                >
                  <div className="space-y-2">
                    {evidences.map((ev, index) => (
                      <div
                        key={index}
                        className="p-3 rounded-lg border bg-secondary/50 border-border"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <Select
                                value={ev.evidence_type_id || "__custom__"}
                                onValueChange={(v) => {
                                  const newEvidences = [...evidences];
                                  const actualValue = v === "__custom__" ? undefined : v;
                                  const selectedType = evidenceTypes.find((et) => et.id === actualValue);
                                  newEvidences[index] = {
                                    ...newEvidences[index],
                                    evidence_type_id: actualValue,
                                    name: selectedType?.name || newEvidences[index].name,
                                    description: selectedType?.description || newEvidences[index].description,
                                  };
                                  setEvidences(newEvidences);
                                }}
                              >
                                <SelectTrigger className="bg-secondary/50 flex-1">
                                  <SelectValue placeholder="Select evidence type..." />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="__custom__">Custom</SelectItem>
                                  {evidenceTypes.map((et) => (
                                    <SelectItem key={et.id} value={et.id}>
                                      {et.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <div className="flex items-center gap-2">
                                <Label className="text-xs text-muted-foreground">Required</Label>
                                <Switch
                                  checked={ev.is_required}
                                  onCheckedChange={(checked) => {
                                    const newEvidences = [...evidences];
                                    newEvidences[index].is_required = checked;
                                    setEvidences(newEvidences);
                                  }}
                                />
                              </div>
                            </div>
                            {!ev.evidence_type_id && (
                              <Input
                                value={ev.name}
                                onChange={(e) => {
                                  const newEvidences = [...evidences];
                                  newEvidences[index].name = e.target.value;
                                  setEvidences(newEvidences);
                                }}
                                className="bg-transparent"
                                placeholder="Custom evidence name"
                              />
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                            onClick={() => removeEvidence(index)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={addEvidence}
                      className="w-full gap-2 mt-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Evidence Requirement
                    </Button>
                  </div>
                </CollapsibleSection>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <Button variant="outline" onClick={handleReset} className="gap-2">
                    <RotateCcw className="w-4 h-4" />
                    Start Over
                  </Button>
                  <Button onClick={handleSave} className="flex-1 gap-2">
                    <Save className="w-4 h-4" />
                    Save RCM
                  </Button>
                </div>
              </div>

              {/* Right: Preview Graph */}
              <div className="lg:col-span-1">
                <GlassCard className="sticky top-6">
                  <GlassCardHeader>
                    <GlassCardTitle className="flex items-center gap-2">
                      <Network className="w-4 h-4 text-primary" />
                      Graph Preview
                    </GlassCardTitle>
                  </GlassCardHeader>
                  <GlassCardContent>
                    <PreviewGraph
                      formState={formState}
                      checkpoints={checkpoints}
                      evidences={evidences}
                      patterns={patterns}
                    />
                  </GlassCardContent>
                </GlassCard>
              </div>
            </div>
          )}

          {/* Saving state */}
          {step === "saving" && (
            <GlassCard>
              <GlassCardContent className="py-16">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 mx-auto mb-4 text-primary animate-spin" />
                  <h3 className="text-lg font-medium mb-2">Saving RCM...</h3>
                  <p className="text-sm text-muted-foreground">
                    Creating records in database and graph
                  </p>
                </div>
              </GlassCardContent>
            </GlassCard>
          )}

          {/* Step 3: Saved */}
          {step === "saved" && savedRCMId && (
            <GlassCard>
              <GlassCardContent className="py-12">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-success/20 flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-success" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">RCM Created Successfully!</h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Your RCM <span className="font-mono text-foreground">{savedRCMId}</span> has been saved.
                  </p>
                  
                  <div className="flex justify-center gap-3">
                    <Button variant="outline" onClick={handleReset} className="gap-2">
                      <Plus className="w-4 h-4" />
                      Create Another
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => router.push(`/ontology?focus=rcm-${savedRCMId}`)}
                      className="gap-2"
                    >
                      <Network className="w-4 h-4" />
                      View in Ontology
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                    <Button onClick={() => router.push("/rcm")} className="gap-2">
                      <ArrowLeft className="w-4 h-4" />
                      Back to RCM List
                    </Button>
                  </div>
                </div>
              </GlassCardContent>
            </GlassCard>
          )}
        </div>
      </main>
    </div>
  );
}

// Step indicator component
function StepIndicator({
  step,
  label,
  active,
  completed,
}: {
  step: number;
  label: string;
  active: boolean;
  completed: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={cn(
          "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium transition-colors",
          completed && "bg-success text-success-foreground",
          active && !completed && "bg-primary text-primary-foreground",
          !active && !completed && "bg-secondary text-muted-foreground"
        )}
      >
        {completed ? <Check className="w-3 h-3" /> : step}
      </div>
      <span
        className={cn(
          "text-sm",
          active && "text-foreground font-medium",
          !active && "text-muted-foreground"
        )}
      >
        {label}
      </span>
    </div>
  );
}

// Collapsible section component
function CollapsibleSection({
  title,
  icon,
  expanded,
  onToggle,
  badge,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  expanded: boolean;
  onToggle: () => void;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <GlassCard>
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-secondary/30 transition-colors"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-medium">{title}</span>
          {badge}
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>
      {expanded && (
        <div className="px-4 pb-4 pt-2 border-t border-border/50">
          {children}
        </div>
      )}
    </GlassCard>
  );
}

// Preview graph component
function PreviewGraph({
  formState,
  checkpoints,
  evidences,
  patterns,
}: {
  formState: {
    pattern_id: string;
    process_name: string;
    risk_description: string;
    name: string;
  };
  checkpoints: CheckpointState[];
  evidences: EvidenceState[];
  patterns: PatternListItem[];
}) {
  const nodes: Array<{ id: string; type: string; label: string; color: string }> = [];
  const edges: Array<{ from: string; to: string }> = [];

  // Process
  if (formState.process_name) {
    nodes.push({
      id: "process",
      type: "Process",
      label: formState.process_name,
      color: NODE_COLORS.Process,
    });
  }

  // Risk
  if (formState.risk_description) {
    const riskLabel = formState.risk_description.slice(0, 25) + (formState.risk_description.length > 25 ? "..." : "");
    nodes.push({
      id: "risk",
      type: "Risk",
      label: riskLabel,
      color: NODE_COLORS.Risk,
    });
    if (formState.process_name) {
      edges.push({ from: "process", to: "risk" });
    }
  }

  // Control
  const controlLabel = formState.name || "Control";
  nodes.push({
    id: "control",
    type: "Control",
    label: controlLabel.slice(0, 25) + (controlLabel.length > 25 ? "..." : ""),
    color: NODE_COLORS.Control,
  });
  if (formState.risk_description) {
    edges.push({ from: "risk", to: "control" });
  }

  // Pattern
  if (formState.pattern_id) {
    const pattern = patterns.find((p) => p.id === formState.pattern_id);
    if (pattern) {
      nodes.push({
        id: "pattern",
        type: "Pattern",
        label: pattern.name,
        color: NODE_COLORS.Pattern,
      });
      edges.push({ from: "control", to: "pattern" });
    }
  }

  // Checkpoints (max 3 for preview)
  const enabledCheckpoints = checkpoints.filter((cp) => cp.is_enabled).slice(0, 3);
  enabledCheckpoints.forEach((cp, i) => {
    nodes.push({
      id: `cp-${i}`,
      type: "CheckPoint",
      label: (cp.name || "CheckPoint").slice(0, 20),
      color: NODE_COLORS.CheckPoint,
    });
    edges.push({ from: "control", to: `cp-${i}` });
  });

  // Evidence (max 2 for preview)
  const displayEvidences = evidences.slice(0, 2);
  displayEvidences.forEach((ev, i) => {
    nodes.push({
      id: `ev-${i}`,
      type: "EvidenceType",
      label: (ev.name || "Evidence").slice(0, 20),
      color: NODE_COLORS.EvidenceType,
    });
    edges.push({ from: "control", to: `ev-${i}` });
  });

  // Calculate positions
  const positions: Record<string, { x: number; y: number }> = {};
  const typeOrder = ["Process", "Risk", "Control", "Pattern", "CheckPoint", "EvidenceType"];
  const nodesByType: Record<string, typeof nodes> = {};

  nodes.forEach((n) => {
    if (!nodesByType[n.type]) nodesByType[n.type] = [];
    nodesByType[n.type].push(n);
  });

  let yOffset = 30;
  typeOrder.forEach((type) => {
    const typeNodes = nodesByType[type] || [];
    const startX = 150 - (typeNodes.length - 1) * 40;
    typeNodes.forEach((n, i) => {
      positions[n.id] = { x: startX + i * 80, y: yOffset };
    });
    if (typeNodes.length > 0) yOffset += 55;
  });

  return (
    <div className="relative w-full h-[300px] rounded-lg bg-background/50 border border-border overflow-hidden">
      {/* Grid background */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(to right, var(--border) 1px, transparent 1px),
            linear-gradient(to bottom, var(--border) 1px, transparent 1px)
          `,
          backgroundSize: "20px 20px",
        }}
      />

      <svg width="100%" height="100%" viewBox="0 0 300 300">
        <defs>
          <marker
            id="preview-arrow"
            markerWidth="6"
            markerHeight="4"
            refX="5"
            refY="2"
            orient="auto"
          >
            <polygon points="0 0, 6 2, 0 4" fill="var(--primary)" opacity="0.5" />
          </marker>
        </defs>

        {/* Edges */}
        {edges.map((edge, i) => {
          const from = positions[edge.from];
          const to = positions[edge.to];
          if (!from || !to) return null;

          return (
            <line
              key={i}
              x1={from.x}
              y1={from.y + 12}
              x2={to.x}
              y2={to.y - 12}
              stroke="var(--primary)"
              strokeWidth="1.5"
              strokeOpacity="0.4"
              markerEnd="url(#preview-arrow)"
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const pos = positions[node.id];
          if (!pos) return null;

          return (
            <g key={node.id} transform={`translate(${pos.x}, ${pos.y})`}>
              <circle
                r="15"
                fill={`${node.color}20`}
                stroke={node.color}
                strokeWidth="2"
              />
              <circle r="10" fill={`${node.color}30`} />
              <text
                y="1"
                textAnchor="middle"
                dominantBaseline="middle"
                fill={node.color}
                fontSize="9"
                fontWeight="600"
              >
                {node.type[0]}
              </text>
              <text
                y="26"
                textAnchor="middle"
                fill="var(--foreground)"
                fontSize="7"
                opacity="0.8"
              >
                {node.label.length > 18 ? node.label.slice(0, 18) + "..." : node.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="absolute bottom-2 left-2 flex flex-wrap gap-2">
        {Object.entries(NODE_COLORS)
          .filter(([type]) => nodes.some((n) => n.type === type))
          .map(([type, color]) => (
            <div key={type} className="flex items-center gap-1">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="text-[9px] text-muted-foreground">{type}</span>
            </div>
          ))}
      </div>

      {/* More indicator */}
      {(checkpoints.filter((cp) => cp.is_enabled).length > 3 || evidences.length > 2) && (
        <div className="absolute bottom-2 right-2 text-[9px] text-muted-foreground">
          + more nodes
        </div>
      )}
    </div>
  );
}
