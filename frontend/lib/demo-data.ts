import type {
  Process,
  Risk,
  RCM,
  Control,
  Sample,
  Evidence,
  Person,
  TestResult,
  Relationship,
  GraphNode,
  GraphEdge,
  OntologyGraph,
  ControlTestStatus,
  RiskHeatmapItem,
  EvidenceCollectionStats,
  AgentMessage,
} from './ontology-types';

// ============ PERSONS ============

export const demoPersons: Person[] = [
  {
    id: 'person-1',
    type: 'Person',
    name: '김철수',
    email: 'kim.cs@company.com',
    role: 'Control Owner',
    department: '재무팀',
  },
  {
    id: 'person-2',
    type: 'Person',
    name: '이영희',
    email: 'lee.yh@company.com',
    role: 'Tester',
    department: '내부감사팀',
  },
  {
    id: 'person-3',
    type: 'Person',
    name: '박민수',
    email: 'park.ms@company.com',
    role: 'Reviewer',
    department: '내부감사팀',
  },
  {
    id: 'person-4',
    type: 'Person',
    name: '정수진',
    email: 'jung.sj@company.com',
    role: 'Control Owner',
    department: '구매팀',
  },
];

// ============ PROCESSES ============

export const demoProcesses: Process[] = [
  {
    id: 'process-1',
    type: 'Process',
    name: '매출채권 회수',
    owner: 'person-1',
    department: '재무팀',
    description: '고객으로부터 매출채권을 회수하는 프로세스',
    createdAt: '2024-01-15T09:00:00Z',
    updatedAt: '2024-12-01T14:30:00Z',
  },
  {
    id: 'process-2',
    type: 'Process',
    name: '구매 및 지급',
    owner: 'person-4',
    department: '구매팀',
    description: '물품 및 서비스 구매 후 대금을 지급하는 프로세스',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-11-28T11:00:00Z',
  },
  {
    id: 'process-3',
    type: 'Process',
    name: '재고 관리',
    owner: 'person-1',
    department: '물류팀',
    description: '재고 입출고 및 실사 관리 프로세스',
    createdAt: '2024-02-01T09:00:00Z',
    updatedAt: '2024-12-05T16:00:00Z',
  },
];

// ============ RISKS ============

export const demoRisks: Risk[] = [
  {
    id: 'risk-1',
    type: 'Risk',
    description: '미수금 장기화로 인한 대손 발생 위험',
    category: 'Financial',
    likelihood: 'Medium',
    impact: 'High',
    processId: 'process-1',
    createdAt: '2024-01-16T10:00:00Z',
  },
  {
    id: 'risk-2',
    type: 'Risk',
    description: '승인 없는 구매로 인한 부정 지출 위험',
    category: 'Compliance',
    likelihood: 'Low',
    impact: 'High',
    processId: 'process-2',
    createdAt: '2024-01-21T11:00:00Z',
  },
  {
    id: 'risk-3',
    type: 'Risk',
    description: '재고 도난 및 분실 위험',
    category: 'Operational',
    likelihood: 'Medium',
    impact: 'Medium',
    processId: 'process-3',
    createdAt: '2024-02-02T09:30:00Z',
  },
  {
    id: 'risk-4',
    type: 'Risk',
    description: '부적절한 매출채권 평가로 인한 재무제표 왜곡',
    category: 'Financial',
    likelihood: 'Low',
    impact: 'High',
    processId: 'process-1',
    createdAt: '2024-03-01T14:00:00Z',
  },
];

// ============ RCMS ============

export const demoRCMs: RCM[] = [
  {
    id: 'rcm-1',
    type: 'RCM',
    rcmId: 'RCM-AR-001',
    objective: '30일 초과 미수금에 대한 검토 및 승인을 통해 대손 위험 최소화',
    frequency: 'Monthly',
    controlType: 'Detective',
    automationLevel: 'Manual',
    processId: 'process-1',
    riskId: 'risk-1',
    assignedTo: 'person-1',
    status: 'Active',
    createdAt: '2024-01-17T09:00:00Z',
    updatedAt: '2024-12-01T10:00:00Z',
  },
  {
    id: 'rcm-2',
    type: 'RCM',
    rcmId: 'RCM-PO-001',
    objective: '구매 주문서 승인 프로세스를 통한 부정 지출 방지',
    frequency: 'Daily',
    controlType: 'Preventive',
    automationLevel: 'Semi-Automated',
    processId: 'process-2',
    riskId: 'risk-2',
    assignedTo: 'person-4',
    status: 'Active',
    createdAt: '2024-01-22T10:00:00Z',
    updatedAt: '2024-11-30T15:00:00Z',
  },
  {
    id: 'rcm-3',
    type: 'RCM',
    rcmId: 'RCM-INV-001',
    objective: '분기별 재고 실사를 통한 재고 정확성 확보',
    frequency: 'Quarterly',
    controlType: 'Detective',
    automationLevel: 'Manual',
    processId: 'process-3',
    riskId: 'risk-3',
    assignedTo: 'person-1',
    status: 'Active',
    createdAt: '2024-02-03T11:00:00Z',
    updatedAt: '2024-12-05T09:00:00Z',
  },
  {
    id: 'rcm-4',
    type: 'RCM',
    rcmId: 'RCM-AR-002',
    objective: '매출채권 연령분석 검토를 통한 적정 대손충당금 설정',
    frequency: 'Monthly',
    controlType: 'Detective',
    automationLevel: 'Semi-Automated',
    processId: 'process-1',
    riskId: 'risk-4',
    assignedTo: 'person-1',
    status: 'Active',
    createdAt: '2024-03-02T10:00:00Z',
    updatedAt: '2024-12-01T11:00:00Z',
  },
];

// ============ CONTROLS ============

export const demoControls: Control[] = [
  {
    id: 'control-1',
    type: 'Control',
    description: '30일 초과 미수금 리스트 검토 및 후속조치 승인',
    nature: 'Detective',
    automationLevel: 'Manual',
    rcmId: 'rcm-1',
    performedBy: 'person-1',
    createdAt: '2024-01-17T09:30:00Z',
  },
  {
    id: 'control-2',
    type: 'Control',
    description: '구매 주문서 결재라인 승인 (100만원 초과 시 부서장 승인)',
    nature: 'Preventive',
    automationLevel: 'IT-Dependent',
    rcmId: 'rcm-2',
    performedBy: 'person-4',
    createdAt: '2024-01-22T10:30:00Z',
  },
  {
    id: 'control-3',
    type: 'Control',
    description: '재고 실사 수행 및 장부 대사',
    nature: 'Detective',
    automationLevel: 'Manual',
    rcmId: 'rcm-3',
    performedBy: 'person-1',
    createdAt: '2024-02-03T11:30:00Z',
  },
  {
    id: 'control-4',
    type: 'Control',
    description: '연령분석표 검토 및 대손충당금 산출 검증',
    nature: 'Detective',
    automationLevel: 'IT-Dependent',
    rcmId: 'rcm-4',
    performedBy: 'person-1',
    createdAt: '2024-03-02T10:30:00Z',
  },
];

// ============ SAMPLES ============

export const demoSamples: Sample[] = [
  {
    id: 'sample-1',
    type: 'Sample',
    period: '2024-Q4',
    sampleSize: 25,
    selectionMethod: 'Random',
    rcmId: 'rcm-1',
    status: 'In Progress',
    dueDate: '2024-12-31',
    createdAt: '2024-10-01T09:00:00Z',
  },
  {
    id: 'sample-2',
    type: 'Sample',
    period: '2024-12',
    sampleSize: 30,
    selectionMethod: 'Systematic',
    rcmId: 'rcm-2',
    status: 'Completed',
    dueDate: '2024-12-15',
    createdAt: '2024-12-01T09:00:00Z',
  },
  {
    id: 'sample-3',
    type: 'Sample',
    period: '2024-Q4',
    sampleSize: 1,
    selectionMethod: 'Full Population',
    rcmId: 'rcm-3',
    status: 'Pending',
    dueDate: '2025-01-15',
    createdAt: '2024-10-01T10:00:00Z',
  },
  {
    id: 'sample-4',
    type: 'Sample',
    period: '2024-11',
    sampleSize: 1,
    selectionMethod: 'Full Population',
    rcmId: 'rcm-4',
    status: 'Completed',
    dueDate: '2024-12-10',
    createdAt: '2024-11-01T09:00:00Z',
  },
];

// ============ EVIDENCES ============

export const demoEvidences: Evidence[] = [
  {
    id: 'evidence-1',
    type: 'Evidence',
    fileName: '미수금_검토보고서_202412.pdf',
    fileType: 'PDF',
    fileUrl: '/uploads/evidence-1.pdf',
    uploadDate: '2024-12-05T14:00:00Z',
    uploadedBy: 'person-1',
    sampleId: 'sample-1',
    status: 'Approved',
    aiAnalysis: '검토보고서 확인 완료. 30일 초과 미수금 15건에 대한 검토 내역 및 후속조치 계획이 포함되어 있음.',
  },
  {
    id: 'evidence-2',
    type: 'Evidence',
    fileName: '구매승인내역_202412.xlsx',
    fileType: 'Excel',
    fileUrl: '/uploads/evidence-2.xlsx',
    uploadDate: '2024-12-10T10:00:00Z',
    uploadedBy: 'person-4',
    sampleId: 'sample-2',
    status: 'Approved',
    extractedData: { totalOrders: 156, approvedOrders: 156, avgApprovalTime: '2.3 days' },
    aiAnalysis: '30건 샘플 전체 적정 승인 완료. 승인 없이 처리된 건 없음.',
  },
  {
    id: 'evidence-3',
    type: 'Evidence',
    fileName: '연령분석표_202411.xlsx',
    fileType: 'Excel',
    fileUrl: '/uploads/evidence-3.xlsx',
    uploadDate: '2024-12-08T11:00:00Z',
    uploadedBy: 'person-1',
    sampleId: 'sample-4',
    status: 'Approved',
    aiAnalysis: '연령분석표 검토 결과, 대손충당금 설정 기준에 따라 적절히 산출됨.',
  },
  {
    id: 'evidence-4',
    type: 'Evidence',
    fileName: '미수금_독촉장_발송내역.pdf',
    fileType: 'PDF',
    fileUrl: '/uploads/evidence-4.pdf',
    uploadDate: '2024-12-06T09:00:00Z',
    uploadedBy: 'person-1',
    sampleId: 'sample-1',
    status: 'Pending Review',
  },
];

// ============ TEST RESULTS ============

export const demoTestResults: TestResult[] = [
  {
    id: 'result-1',
    type: 'TestResult',
    sampleId: 'sample-2',
    result: 'Pass',
    findings: '30건 샘플 테스트 결과 모두 적정 승인 프로세스를 준수함.',
    testedDate: '2024-12-12T15:00:00Z',
    testerId: 'person-2',
    reviewerId: 'person-3',
    reviewDate: '2024-12-13T10:00:00Z',
  },
  {
    id: 'result-2',
    type: 'TestResult',
    sampleId: 'sample-4',
    result: 'Pass',
    findings: '연령분석표 기준 대손충당금 산출 적정.',
    testedDate: '2024-12-09T14:00:00Z',
    testerId: 'person-2',
    reviewerId: 'person-3',
    reviewDate: '2024-12-10T11:00:00Z',
  },
];

// ============ RELATIONSHIPS ============

export const demoRelationships: Relationship[] = [
  // Process -> Risk
  { id: 'rel-1', type: 'HAS_RISK', sourceId: 'process-1', sourceType: 'Process', targetId: 'risk-1', targetType: 'Risk', createdAt: '2024-01-16T10:00:00Z' },
  { id: 'rel-2', type: 'HAS_RISK', sourceId: 'process-2', sourceType: 'Process', targetId: 'risk-2', targetType: 'Risk', createdAt: '2024-01-21T11:00:00Z' },
  { id: 'rel-3', type: 'HAS_RISK', sourceId: 'process-3', sourceType: 'Process', targetId: 'risk-3', targetType: 'Risk', createdAt: '2024-02-02T09:30:00Z' },
  { id: 'rel-4', type: 'HAS_RISK', sourceId: 'process-1', sourceType: 'Process', targetId: 'risk-4', targetType: 'Risk', createdAt: '2024-03-01T14:00:00Z' },
  
  // Process -> RCM
  { id: 'rel-5', type: 'OWNS_RCM', sourceId: 'process-1', sourceType: 'Process', targetId: 'rcm-1', targetType: 'RCM', createdAt: '2024-01-17T09:00:00Z' },
  { id: 'rel-6', type: 'OWNS_RCM', sourceId: 'process-2', sourceType: 'Process', targetId: 'rcm-2', targetType: 'RCM', createdAt: '2024-01-22T10:00:00Z' },
  { id: 'rel-7', type: 'OWNS_RCM', sourceId: 'process-3', sourceType: 'Process', targetId: 'rcm-3', targetType: 'RCM', createdAt: '2024-02-03T11:00:00Z' },
  { id: 'rel-8', type: 'OWNS_RCM', sourceId: 'process-1', sourceType: 'Process', targetId: 'rcm-4', targetType: 'RCM', createdAt: '2024-03-02T10:00:00Z' },
  
  // Risk -> Control
  { id: 'rel-9', type: 'MITIGATED_BY', sourceId: 'risk-1', sourceType: 'Risk', targetId: 'control-1', targetType: 'Control', createdAt: '2024-01-17T09:30:00Z' },
  { id: 'rel-10', type: 'MITIGATED_BY', sourceId: 'risk-2', sourceType: 'Risk', targetId: 'control-2', targetType: 'Control', createdAt: '2024-01-22T10:30:00Z' },
  { id: 'rel-11', type: 'MITIGATED_BY', sourceId: 'risk-3', sourceType: 'Risk', targetId: 'control-3', targetType: 'Control', createdAt: '2024-02-03T11:30:00Z' },
  { id: 'rel-12', type: 'MITIGATED_BY', sourceId: 'risk-4', sourceType: 'Risk', targetId: 'control-4', targetType: 'Control', createdAt: '2024-03-02T10:30:00Z' },
  
  // RCM -> Control
  { id: 'rel-13', type: 'TESTS_CONTROL', sourceId: 'rcm-1', sourceType: 'RCM', targetId: 'control-1', targetType: 'Control', createdAt: '2024-01-17T09:30:00Z' },
  { id: 'rel-14', type: 'TESTS_CONTROL', sourceId: 'rcm-2', sourceType: 'RCM', targetId: 'control-2', targetType: 'Control', createdAt: '2024-01-22T10:30:00Z' },
  { id: 'rel-15', type: 'TESTS_CONTROL', sourceId: 'rcm-3', sourceType: 'RCM', targetId: 'control-3', targetType: 'Control', createdAt: '2024-02-03T11:30:00Z' },
  { id: 'rel-16', type: 'TESTS_CONTROL', sourceId: 'rcm-4', sourceType: 'RCM', targetId: 'control-4', targetType: 'Control', createdAt: '2024-03-02T10:30:00Z' },
  
  // RCM -> Sample
  { id: 'rel-17', type: 'REQUIRES_SAMPLE', sourceId: 'rcm-1', sourceType: 'RCM', targetId: 'sample-1', targetType: 'Sample', createdAt: '2024-10-01T09:00:00Z' },
  { id: 'rel-18', type: 'REQUIRES_SAMPLE', sourceId: 'rcm-2', sourceType: 'RCM', targetId: 'sample-2', targetType: 'Sample', createdAt: '2024-12-01T09:00:00Z' },
  { id: 'rel-19', type: 'REQUIRES_SAMPLE', sourceId: 'rcm-3', sourceType: 'RCM', targetId: 'sample-3', targetType: 'Sample', createdAt: '2024-10-01T10:00:00Z' },
  { id: 'rel-20', type: 'REQUIRES_SAMPLE', sourceId: 'rcm-4', sourceType: 'RCM', targetId: 'sample-4', targetType: 'Sample', createdAt: '2024-11-01T09:00:00Z' },
  
  // Sample -> Evidence
  { id: 'rel-21', type: 'EVIDENCED_BY', sourceId: 'sample-1', sourceType: 'Sample', targetId: 'evidence-1', targetType: 'Evidence', createdAt: '2024-12-05T14:00:00Z' },
  { id: 'rel-22', type: 'EVIDENCED_BY', sourceId: 'sample-2', sourceType: 'Sample', targetId: 'evidence-2', targetType: 'Evidence', createdAt: '2024-12-10T10:00:00Z' },
  { id: 'rel-23', type: 'EVIDENCED_BY', sourceId: 'sample-4', sourceType: 'Sample', targetId: 'evidence-3', targetType: 'Evidence', createdAt: '2024-12-08T11:00:00Z' },
  { id: 'rel-24', type: 'EVIDENCED_BY', sourceId: 'sample-1', sourceType: 'Sample', targetId: 'evidence-4', targetType: 'Evidence', createdAt: '2024-12-06T09:00:00Z' },
  
  // Sample -> TestResult
  { id: 'rel-25', type: 'HAS_RESULT', sourceId: 'sample-2', sourceType: 'Sample', targetId: 'result-1', targetType: 'TestResult', createdAt: '2024-12-12T15:00:00Z' },
  { id: 'rel-26', type: 'HAS_RESULT', sourceId: 'sample-4', sourceType: 'Sample', targetId: 'result-2', targetType: 'TestResult', createdAt: '2024-12-09T14:00:00Z' },
  
  // RCM -> Person (Assigned)
  { id: 'rel-27', type: 'ASSIGNED_TO', sourceId: 'rcm-1', sourceType: 'RCM', targetId: 'person-1', targetType: 'Person', createdAt: '2024-01-17T09:00:00Z' },
  { id: 'rel-28', type: 'ASSIGNED_TO', sourceId: 'rcm-2', sourceType: 'RCM', targetId: 'person-4', targetType: 'Person', createdAt: '2024-01-22T10:00:00Z' },
  { id: 'rel-29', type: 'ASSIGNED_TO', sourceId: 'rcm-3', sourceType: 'RCM', targetId: 'person-1', targetType: 'Person', createdAt: '2024-02-03T11:00:00Z' },
  { id: 'rel-30', type: 'ASSIGNED_TO', sourceId: 'rcm-4', sourceType: 'RCM', targetId: 'person-1', targetType: 'Person', createdAt: '2024-03-02T10:00:00Z' },
];

// ============ GRAPH DATA ============

const nodeColors: Record<string, string> = {
  Process: '#6366f1',     // Indigo - primary processes
  Risk: '#f43f5e',        // Rose - risk indicators
  RCM: '#06b6d4',         // Cyan - RCM items
  Control: '#10b981',     // Emerald - controls
  Sample: '#f59e0b',      // Amber - samples
  Evidence: '#8b5cf6',    // Violet - evidence
  Person: '#64748b',      // Slate - persons
  TestResult: '#22c55e',  // Green - test results
  // Ontology-specific node types
  Pattern: '#8b5cf6',     // Purple - patterns
  CheckPoint: '#06b6d4',  // Cyan - checkpoints
  EvidenceType: '#f59e0b', // Amber - evidence types
};

const nodeSizes: Record<string, number> = {
  Process: 50,
  Risk: 40,
  RCM: 45,
  Control: 40,
  Sample: 35,
  Evidence: 30,
  Person: 35,
  TestResult: 35,
};

export function buildGraphData(): OntologyGraph {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  
  // Add Process nodes
  demoProcesses.forEach((p, i) => {
    nodes.push({
      id: p.id,
      type: 'Process',
      label: p.name,
      data: p,
      x: 100,
      y: 150 + i * 200,
      color: nodeColors.Process,
      size: nodeSizes.Process,
    });
  });
  
  // Add Risk nodes
  demoRisks.forEach((r, i) => {
    nodes.push({
      id: r.id,
      type: 'Risk',
      label: r.description.substring(0, 20) + '...',
      data: r,
      x: 300,
      y: 100 + i * 150,
      color: nodeColors.Risk,
      size: nodeSizes.Risk,
    });
  });
  
  // Add RCM nodes
  demoRCMs.forEach((rcm, i) => {
    nodes.push({
      id: rcm.id,
      type: 'RCM',
      label: rcm.rcmId,
      data: rcm,
      x: 500,
      y: 100 + i * 150,
      color: nodeColors.RCM,
      size: nodeSizes.RCM,
    });
  });
  
  // Add Control nodes
  demoControls.forEach((c, i) => {
    nodes.push({
      id: c.id,
      type: 'Control',
      label: c.description.substring(0, 20) + '...',
      data: c,
      x: 700,
      y: 100 + i * 150,
      color: nodeColors.Control,
      size: nodeSizes.Control,
    });
  });
  
  // Add Sample nodes
  demoSamples.forEach((s, i) => {
    nodes.push({
      id: s.id,
      type: 'Sample',
      label: `Sample ${s.period}`,
      data: s,
      x: 700,
      y: 100 + i * 150,
      color: nodeColors.Sample,
      size: nodeSizes.Sample,
    });
  });
  
  // Add Evidence nodes
  demoEvidences.forEach((e, i) => {
    nodes.push({
      id: e.id,
      type: 'Evidence',
      label: e.fileName.substring(0, 15) + '...',
      data: e,
      x: 900,
      y: 80 + i * 120,
      color: nodeColors.Evidence,
      size: nodeSizes.Evidence,
    });
  });
  
  // Add Person nodes
  demoPersons.forEach((p, i) => {
    nodes.push({
      id: p.id,
      type: 'Person',
      label: p.name,
      data: p,
      x: 100,
      y: 500 + i * 80,
      color: nodeColors.Person,
      size: nodeSizes.Person,
    });
  });
  
  // Add TestResult nodes
  demoTestResults.forEach((t, i) => {
    nodes.push({
      id: t.id,
      type: 'TestResult',
      label: `Test: ${t.result}`,
      data: t,
      x: 900,
      y: 450 + i * 100,
      color: nodeColors.TestResult,
      size: nodeSizes.TestResult,
    });
  });
  
  // Add edges from relationships
  demoRelationships.forEach((rel) => {
    edges.push({
      id: rel.id,
      source: rel.sourceId,
      target: rel.targetId,
      type: rel.type,
      label: rel.type.replace(/_/g, ' '),
      animated: rel.type === 'EVIDENCED_BY' || rel.type === 'HAS_RESULT',
    });
  });
  
  return { nodes, edges };
}

// ============ DASHBOARD DATA ============

export const demoControlTestStatus: ControlTestStatus[] = [
  { rcmId: 'rcm-1', rcmName: 'RCM-AR-001', totalSamples: 25, completedSamples: 18, passRate: 94, status: 'On Track' },
  { rcmId: 'rcm-2', rcmName: 'RCM-PO-001', totalSamples: 30, completedSamples: 30, passRate: 100, status: 'On Track' },
  { rcmId: 'rcm-3', rcmName: 'RCM-INV-001', totalSamples: 1, completedSamples: 0, passRate: 0, status: 'At Risk' },
  { rcmId: 'rcm-4', rcmName: 'RCM-AR-002', totalSamples: 1, completedSamples: 1, passRate: 100, status: 'On Track' },
];

export const demoRiskHeatmap: RiskHeatmapItem[] = [
  { riskId: 'risk-1', description: '미수금 장기화 대손 위험', likelihood: 3, impact: 4, score: 12, controlEffectiveness: 85 },
  { riskId: 'risk-2', description: '승인 없는 구매 부정 위험', likelihood: 2, impact: 4, score: 8, controlEffectiveness: 95 },
  { riskId: 'risk-3', description: '재고 도난 및 분실 위험', likelihood: 3, impact: 3, score: 9, controlEffectiveness: 70 },
  { riskId: 'risk-4', description: '매출채권 평가 왜곡 위험', likelihood: 2, impact: 4, score: 8, controlEffectiveness: 90 },
];

export const demoEvidenceStats: EvidenceCollectionStats = {
  total: 57,
  collected: 45,
  pending: 8,
  rejected: 4,
  collectionRate: 78.9,
};

// ============ AGENT DEMO MESSAGES ============

export const demoAgentMessages: AgentMessage[] = [
  {
    id: 'msg-1',
    role: 'user',
    content: '매출채권 회수 프로세스에서 60일 초과 미수금에 대해 주간 검토를 수행하는 새로운 통제를 추가하고 싶어.',
    timestamp: '2024-12-15T09:00:00Z',
  },
  {
    id: 'msg-2',
    role: 'assistant',
    content: `새로운 RCM을 구조화했습니다.

**RCM-AR-003: 60일 초과 미수금 주간 검토**

- **프로세스**: 매출채권 회수 (기존)
- **리스크**: 장기 미수금 증가로 인한 현금흐름 악화
- **통제 유형**: Detective (탐지)
- **빈도**: Weekly (주간)
- **자동화 수준**: Manual

**필요 증빙:**
1. 주간 미수금 연령분석 보고서
2. 검토자 승인 기록
3. 고객 연락 로그

온톨로지에 추가하시겠습니까?`,
    timestamp: '2024-12-15T09:00:05Z',
    graphUpdates: {
      nodesCreated: [],
      edgesCreated: [],
      nodesUpdated: [],
    },
  },
  {
    id: 'msg-3',
    role: 'user',
    content: '좋아, 추가해줘. 그리고 현재 RCM-AR-001의 테스트 진행 현황을 알려줘.',
    timestamp: '2024-12-15T09:01:00Z',
  },
  {
    id: 'msg-4',
    role: 'assistant',
    content: `RCM-AR-003이 온톨로지에 추가되었습니다.

---

**RCM-AR-001 테스트 현황:**

| 항목 | 상태 |
|------|------|
| 샘플 기간 | 2024-Q4 |
| 샘플 크기 | 25건 |
| 완료 | 18건 (72%) |
| 증빙 수집 | 2건 업로드됨 |
| 테스트 결과 | 진행 중 |

**수집된 증빙:**
1. 미수금_검토보고서_202412.pdf - 승인됨
2. 미수금_독촉장_발송내역.pdf - 검토 대기중

남은 7건의 샘플에 대한 증빙이 필요합니다. 담당자에게 알림을 보내시겠습니까?`,
    timestamp: '2024-12-15T09:01:10Z',
  },
];

export { nodeColors, nodeSizes };
