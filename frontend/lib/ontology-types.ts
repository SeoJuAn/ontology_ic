// ===========================================
// ONTOLOGY SCHEMA TYPES
// Backend API should implement these structures
// ===========================================

// ============ NODE TYPES ============

export interface Process {
  id: string;
  type: 'Process';
  name: string;
  owner: string;
  department: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Risk {
  id: string;
  type: 'Risk';
  description: string;
  category: 'Financial' | 'Operational' | 'Compliance' | 'Strategic';
  likelihood: 'Low' | 'Medium' | 'High';
  impact: 'Low' | 'Medium' | 'High';
  processId: string;
  createdAt: string;
}

export interface RCM {
  id: string;
  type: 'RCM';
  rcmId: string; // Human-readable ID like "RCM-001"
  objective: string;
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Annually';
  controlType: 'Preventive' | 'Detective' | 'Corrective';
  automationLevel: 'Manual' | 'Semi-Automated' | 'Fully-Automated';
  processId: string;
  riskId: string;
  assignedTo: string;
  status: 'Draft' | 'Active' | 'Under Review' | 'Deprecated';
  createdAt: string;
  updatedAt: string;
}

export interface Control {
  id: string;
  type: 'Control';
  description: string;
  nature: 'Preventive' | 'Detective';
  automationLevel: 'Manual' | 'IT-Dependent' | 'Automated';
  rcmId: string;
  performedBy: string;
  createdAt: string;
}

export interface Sample {
  id: string;
  type: 'Sample';
  period: string; // e.g., "2024-Q4"
  sampleSize: number;
  selectionMethod: 'Random' | 'Systematic' | 'Judgmental' | 'Full Population';
  rcmId: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  dueDate: string;
  createdAt: string;
}

export interface Evidence {
  id: string;
  type: 'Evidence';
  fileName: string;
  fileType: 'PDF' | 'Excel' | 'Image' | 'Word' | 'Other';
  fileUrl: string;
  uploadDate: string;
  uploadedBy: string;
  sampleId: string;
  status: 'Pending Review' | 'Approved' | 'Rejected' | 'Needs Clarification';
  extractedData?: Record<string, unknown>;
  aiAnalysis?: string;
}

export interface Person {
  id: string;
  type: 'Person';
  name: string;
  email: string;
  role: 'Control Owner' | 'Tester' | 'Reviewer' | 'Admin';
  department: string;
  avatar?: string;
}

export interface TestResult {
  id: string;
  type: 'TestResult';
  sampleId: string;
  result: 'Pass' | 'Fail' | 'Partial' | 'N/A';
  findings?: string;
  testedDate: string;
  testerId: string;
  reviewerId?: string;
  reviewDate?: string;
}

// ============ RELATIONSHIP TYPES ============

export type RelationshipType =
  | 'HAS_RISK'           // Process -> Risk
  | 'OWNS_RCM'           // Process -> RCM
  | 'MITIGATED_BY'       // Risk -> Control
  | 'TESTS_CONTROL'      // RCM -> Control
  | 'REQUIRES_SAMPLE'    // RCM -> Sample
  | 'ASSIGNED_TO'        // RCM -> Person
  | 'EVIDENCED_BY'       // Sample -> Evidence
  | 'HAS_RESULT'         // Sample -> TestResult
  | 'UPLOADED_BY'        // Evidence -> Person
  | 'VALIDATES'          // Evidence -> Control
  | 'PERFORMED_BY'       // Control -> Person
  | 'TESTED_BY'          // TestResult -> Person
  // Ontology-specific relationships
  | 'INSTANTIATES'       // Control -> Pattern
  | 'HAS_CHECKPOINT'     // Control -> CheckPoint
  | 'REQUIRES_EVIDENCE'; // Control -> EvidenceType

export interface Relationship {
  id: string;
  type: RelationshipType;
  sourceId: string;
  sourceType: NodeType;
  targetId: string;
  targetType: NodeType;
  properties?: Record<string, unknown>;
  createdAt: string;
}

// ============ UNION TYPES ============

export type NodeType = 
  | 'Process' 
  | 'Risk' 
  | 'RCM' 
  | 'Control' 
  | 'Sample' 
  | 'Evidence' 
  | 'Person' 
  | 'TestResult'
  // Ontology-specific node types
  | 'Pattern'
  | 'CheckPoint'
  | 'EvidenceType';

export type OntologyNode = 
  | Process 
  | Risk 
  | RCM 
  | Control 
  | Sample 
  | Evidence 
  | Person 
  | TestResult;

// ============ GRAPH VISUALIZATION ============

export interface GraphNode {
  id: string;
  type: NodeType;
  label: string;
  data: OntologyNode;
  x?: number;
  y?: number;
  color?: string;
  size?: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: RelationshipType;
  label?: string;
  animated?: boolean;
}

export interface OntologyGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

// ============ API RESPONSE TYPES ============

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ============ LLM STRUCTURING TYPES ============

export interface RCMStructureRequest {
  naturalLanguageInput: string;
  processId?: string;
}

export interface RCMStructureResponse {
  process: Partial<Process>;
  risk: Partial<Risk>;
  control: Partial<Control>;
  rcm: Partial<RCM>;
  sampleRequirement: {
    selectionMethod: string;
    evidenceNeeded: string[];
  };
  confidence: number;
  suggestedRelationships: Array<{
    type: RelationshipType;
    sourceType: NodeType;
    targetType: NodeType;
  }>;
}

// ============ AGENT TYPES ============

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  attachments?: Evidence[];
  graphUpdates?: {
    nodesCreated: GraphNode[];
    edgesCreated: GraphEdge[];
    nodesUpdated: string[];
  };
}

export interface AgentSession {
  id: string;
  name: string;
  messages: AgentMessage[];
  context: {
    selectedNodes: string[];
    activeRCM?: string;
    activeSample?: string;
  };
  createdAt: string;
  updatedAt: string;
}

// ============ DASHBOARD TYPES ============

export interface ControlTestStatus {
  rcmId: string;
  rcmName: string;
  totalSamples: number;
  completedSamples: number;
  passRate: number;
  status: 'On Track' | 'At Risk' | 'Overdue';
}

export interface RiskHeatmapItem {
  riskId: string;
  description: string;
  likelihood: number; // 1-5
  impact: number; // 1-5
  score: number; // likelihood * impact
  controlEffectiveness: number; // 0-100%
}

export interface EvidenceCollectionStats {
  total: number;
  collected: number;
  pending: number;
  rejected: number;
  collectionRate: number;
}
