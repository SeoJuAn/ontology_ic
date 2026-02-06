// ===========================================
// ONTOLOGY SCHEMA DEFINITION TYPES
// Used for defining and managing the ontology structure
// ===========================================

// ============ PROPERTY DEFINITIONS ============

export type PropertyType = 'string' | 'number' | 'boolean' | 'date' | 'enum' | 'array' | 'object';

export interface PropertyDefinition {
  name: string;
  type: PropertyType;
  required: boolean;
  enumValues?: string[];
  description?: string;
  defaultValue?: unknown;
}

// ============ NODE TYPE DEFINITIONS ============

export interface NodeTypeDefinition {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  properties: PropertyDefinition[];
}

// ============ RELATION TYPE DEFINITIONS ============

export interface RelationTypeDefinition {
  id: string;
  name: string;
  sourceType: string;
  targetType: string;
  description?: string;
}

// ============ PATTERN DEFINITIONS ============

export interface PatternParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'string[]' | 'number[]';
  required: boolean;
  description: string;
  defaultValue?: unknown;
}

export interface PatternDefinition {
  id: string;
  name: string;
  description: string;
  parameters: PatternParameter[];
  defaultCheckpoints: string[];
  requiredEvidenceTypes: string[];
}

// ============ CHECKPOINT METHOD DEFINITIONS ============

export type CheckPointOutputType = 'pass_fail' | 'score' | 'value';

export interface CheckPointMethod {
  id: string;
  name: string;
  description: string;
  requiredInputs: string[];
  outputType: CheckPointOutputType;
}

// ============ FULL SCHEMA ============

export interface OntologySchema {
  version: string;
  nodeTypes: NodeTypeDefinition[];
  relationTypes: RelationTypeDefinition[];
  patterns: PatternDefinition[];
  checkpointMethods: CheckPointMethod[];
  updatedAt?: string;
}

// ============ DEFAULT SCHEMA DATA ============

export const DEFAULT_NODE_TYPES: NodeTypeDefinition[] = [
  {
    id: 'Process',
    name: 'Process',
    description: '업무 프로세스',
    color: '#6366f1',
    icon: 'workflow',
    properties: [
      { name: 'name', type: 'string', required: true, description: '프로세스명' },
      { name: 'owner', type: 'string', required: true, description: '담당자' },
      { name: 'department', type: 'string', required: true, description: '부서' },
      { name: 'description', type: 'string', required: false, description: '설명' },
    ],
  },
  {
    id: 'Risk',
    name: 'Risk',
    description: '위험',
    color: '#f43f5e',
    icon: 'alert-triangle',
    properties: [
      { name: 'description', type: 'string', required: true, description: '위험 설명' },
      { name: 'category', type: 'enum', required: true, enumValues: ['Financial', 'Operational', 'Compliance', 'Strategic'], description: '위험 유형' },
      { name: 'likelihood', type: 'enum', required: true, enumValues: ['Low', 'Medium', 'High'], description: '발생 가능성' },
      { name: 'impact', type: 'enum', required: true, enumValues: ['Low', 'Medium', 'High'], description: '영향도' },
    ],
  },
  {
    id: 'Control',
    name: 'Control',
    description: '통제활동',
    color: '#10b981',
    icon: 'shield-check',
    properties: [
      { name: 'description', type: 'string', required: true, description: '통제 설명' },
      { name: 'nature', type: 'enum', required: true, enumValues: ['Preventive', 'Detective'], description: '통제 성격' },
      { name: 'frequency', type: 'enum', required: true, enumValues: ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Annually'], description: '수행 빈도' },
      { name: 'automationLevel', type: 'enum', required: true, enumValues: ['Manual', 'IT-Dependent', 'Automated'], description: '자동화 수준' },
      { name: 'owner', type: 'string', required: true, description: '통제 담당자' },
    ],
  },
  {
    id: 'Pattern',
    name: 'Pattern',
    description: '통제 패턴 템플릿',
    color: '#8b5cf6',
    icon: 'puzzle',
    properties: [
      { name: 'name', type: 'string', required: true, description: '패턴명' },
      { name: 'description', type: 'string', required: true, description: '패턴 설명' },
      { name: 'parameters', type: 'object', required: true, description: '패턴 파라미터' },
    ],
  },
  {
    id: 'CheckPoint',
    name: 'CheckPoint',
    description: '검증 항목',
    color: '#06b6d4',
    icon: 'check-circle',
    properties: [
      { name: 'description', type: 'string', required: true, description: '검증 항목 설명' },
      { name: 'method', type: 'string', required: true, description: '검증 방법' },
      { name: 'passCriteria', type: 'string', required: true, description: '통과 기준' },
      { name: 'status', type: 'enum', required: false, enumValues: ['pending', 'pass', 'fail'], description: '검증 상태' },
    ],
  },
  {
    id: 'EvidenceType',
    name: 'EvidenceType',
    description: '증빙 유형',
    color: '#f59e0b',
    icon: 'file-text',
    properties: [
      { name: 'name', type: 'string', required: true, description: '증빙 유형명' },
      { name: 'description', type: 'string', required: false, description: '설명' },
      { name: 'expectedFormat', type: 'enum', required: false, enumValues: ['PDF', 'Excel', 'Image', 'Word'], description: '예상 포맷' },
    ],
  },
  {
    id: 'Sample',
    name: 'Sample',
    description: '샘플',
    color: '#ec4899',
    icon: 'layers',
    properties: [
      { name: 'period', type: 'string', required: true, description: '샘플 기간' },
      { name: 'size', type: 'number', required: true, description: '샘플 크기' },
      { name: 'status', type: 'enum', required: true, enumValues: ['pending', 'in_progress', 'completed'], description: '상태' },
    ],
  },
  {
    id: 'Evidence',
    name: 'Evidence',
    description: '증빙 문서',
    color: '#14b8a6',
    icon: 'file',
    properties: [
      { name: 'filename', type: 'string', required: true, description: '파일명' },
      { name: 'fileType', type: 'string', required: true, description: '파일 유형' },
      { name: 'uploadDate', type: 'date', required: true, description: '업로드 일자' },
      { name: 'status', type: 'enum', required: true, enumValues: ['pending', 'approved', 'rejected'], description: '상태' },
    ],
  },
];

export const DEFAULT_RELATION_TYPES: RelationTypeDefinition[] = [
  { id: 'HAS_RISK', name: 'HAS_RISK', sourceType: 'Process', targetType: 'Risk', description: '프로세스가 가진 위험' },
  { id: 'MITIGATED_BY', name: 'MITIGATED_BY', sourceType: 'Risk', targetType: 'Control', description: '위험을 완화하는 통제' },
  { id: 'INSTANTIATES', name: 'INSTANTIATES', sourceType: 'Control', targetType: 'Pattern', description: '통제가 따르는 패턴' },
  { id: 'HAS_CHECKPOINT', name: 'HAS_CHECKPOINT', sourceType: 'Control', targetType: 'CheckPoint', description: '통제의 검증 항목' },
  { id: 'REQUIRES_EVIDENCE', name: 'REQUIRES_EVIDENCE', sourceType: 'Control', targetType: 'EvidenceType', description: '필요한 증빙 유형' },
  { id: 'HAS_SAMPLE', name: 'HAS_SAMPLE', sourceType: 'Control', targetType: 'Sample', description: '통제의 샘플' },
  { id: 'EVIDENCED_BY', name: 'EVIDENCED_BY', sourceType: 'Sample', targetType: 'Evidence', description: '샘플의 증빙' },
];

export const DEFAULT_PATTERNS: PatternDefinition[] = [
  {
    id: 'P-001',
    name: 'N-Way Matching',
    description: 'N개 문서 간 특정 필드 값을 대사하여 일치 여부를 검증',
    parameters: [
      { name: 'sourceDocs', type: 'string[]', required: true, description: '대사 대상 문서 목록' },
      { name: 'matchFields', type: 'string[]', required: true, description: '비교할 필드 (금액, 수량 등)' },
      { name: 'tolerance', type: 'number', required: false, description: '허용 오차', defaultValue: 0 },
    ],
    defaultCheckpoints: ['amount_matching', 'existence_check', 'date_comparison'],
    requiredEvidenceTypes: ['대사보고서'],
  },
  {
    id: 'P-002',
    name: '승인/결재 확인',
    description: '승인자의 존재와 권한 적정성을 확인',
    parameters: [
      { name: 'approvalLevel', type: 'string', required: true, description: '필요 승인 등급 (과장급, 부장급 등)' },
      { name: 'requiredSigners', type: 'number', required: false, description: '필요 서명자 수', defaultValue: 1 },
    ],
    defaultCheckpoints: ['authority_check', 'existence_check'],
    requiredEvidenceTypes: ['승인문서', '결재내역'],
  },
  {
    id: 'P-003',
    name: '기간 마감 검토',
    description: '특정 기간 경계에서의 컷오프 적정성을 검증',
    parameters: [
      { name: 'cutoffDate', type: 'string', required: true, description: '마감 기준일' },
      { name: 'gracePeriodDays', type: 'number', required: false, description: '유예 기간(일)', defaultValue: 0 },
    ],
    defaultCheckpoints: ['date_comparison', 'existence_check'],
    requiredEvidenceTypes: ['마감보고서', '거래내역'],
  },
  {
    id: 'P-004',
    name: '시스템 자동 통제',
    description: 'ERP 등 시스템의 자동 통제 설정이 올바르게 구성되어 있는지 확인',
    parameters: [
      { name: 'systemName', type: 'string', required: true, description: '시스템명' },
      { name: 'controlSettings', type: 'string[]', required: true, description: '확인할 설정 항목' },
    ],
    defaultCheckpoints: ['existence_check'],
    requiredEvidenceTypes: ['시스템설정 스크린샷', '설정변경이력'],
  },
  {
    id: 'P-005',
    name: '분석적 검토',
    description: '기간 간 또는 예산 대비 변동을 분석하여 이상 여부를 확인',
    parameters: [
      { name: 'comparisonType', type: 'string', required: true, description: '비교 유형 (전기대비, 예산대비 등)' },
      { name: 'thresholdPercent', type: 'number', required: true, description: '이상 판단 기준 (%)' },
    ],
    defaultCheckpoints: ['analytical_review'],
    requiredEvidenceTypes: ['분석보고서', '비교자료'],
  },
  {
    id: 'P-006',
    name: '접근권한 통제',
    description: '시스템 접근 권한 및 직무분리를 검증',
    parameters: [
      { name: 'systemName', type: 'string', required: true, description: '대상 시스템' },
      { name: 'sodRules', type: 'string[]', required: false, description: '직무분리 규칙' },
    ],
    defaultCheckpoints: ['authority_check', 'existence_check'],
    requiredEvidenceTypes: ['권한목록', 'SoD 검토보고서'],
  },
  {
    id: 'P-007',
    name: '계정 조정',
    description: '보조원장과 총계정원장 간 조정을 검증',
    parameters: [
      { name: 'accountName', type: 'string', required: true, description: '대상 계정' },
      { name: 'reconciliationFrequency', type: 'string', required: true, description: '조정 주기' },
    ],
    defaultCheckpoints: ['amount_matching', 'existence_check'],
    requiredEvidenceTypes: ['조정보고서', '원장내역'],
  },
];

export const DEFAULT_CHECKPOINT_METHODS: CheckPointMethod[] = [
  {
    id: 'amount_matching',
    name: '금액대사',
    description: '지정된 문서 간 금액을 비교하여 차이가 허용 오차 이내인지 확인',
    requiredInputs: ['sourceAmounts', 'tolerance'],
    outputType: 'pass_fail',
  },
  {
    id: 'existence_check',
    name: '존재확인',
    description: '필수 필드나 문서가 존재하는지 확인',
    requiredInputs: ['targetFields'],
    outputType: 'pass_fail',
  },
  {
    id: 'date_comparison',
    name: '일자비교',
    description: '날짜의 순서나 범위가 적절한지 검증',
    requiredInputs: ['dates', 'expectedOrder'],
    outputType: 'pass_fail',
  },
  {
    id: 'authority_check',
    name: '권한확인',
    description: '승인자가 권한 기준에 부합하는지 확인',
    requiredInputs: ['approver', 'requiredLevel'],
    outputType: 'pass_fail',
  },
  {
    id: 'analytical_review',
    name: '분석적검토',
    description: '기간 간 또는 예산 대비 변동을 분석',
    requiredInputs: ['currentValue', 'comparisonValue', 'threshold'],
    outputType: 'score',
  },
];

export const DEFAULT_SCHEMA: OntologySchema = {
  version: '1.0.0',
  nodeTypes: DEFAULT_NODE_TYPES,
  relationTypes: DEFAULT_RELATION_TYPES,
  patterns: DEFAULT_PATTERNS,
  checkpointMethods: DEFAULT_CHECKPOINT_METHODS,
};

// ============ ICON MAPPING ============

export const NODE_TYPE_ICONS: Record<string, string> = {
  'workflow': 'GitBranch',
  'alert-triangle': 'AlertTriangle',
  'shield-check': 'ShieldCheck',
  'puzzle': 'Puzzle',
  'check-circle': 'CheckCircle',
  'file-text': 'FileText',
  'layers': 'Layers',
  'file': 'File',
};
