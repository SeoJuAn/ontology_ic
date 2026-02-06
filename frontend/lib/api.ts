/**
 * API client for the ontology backend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

/**
 * Generic fetch wrapper with error handling
 */
async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  };
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail || `API Error: ${response.status}`);
  }
  
  return response.json();
}

// ============ Schema API ============

export const schemaAPI = {
  getSchema: () => fetchAPI('/api/schema'),
  
  updateSchema: (schema: unknown) =>
    fetchAPI('/api/schema', {
      method: 'PUT',
      body: JSON.stringify(schema),
    }),
  
  getPatterns: () => fetchAPI('/api/schema/patterns'),
  
  createPattern: (pattern: unknown) =>
    fetchAPI('/api/schema/patterns', {
      method: 'POST',
      body: JSON.stringify(pattern),
    }),
  
  updatePattern: (id: string, pattern: unknown) =>
    fetchAPI(`/api/schema/patterns/${id}`, {
      method: 'PUT',
      body: JSON.stringify(pattern),
    }),
  
  deletePattern: (id: string) =>
    fetchAPI(`/api/schema/patterns/${id}`, {
      method: 'DELETE',
    }),
  
  getCheckpointMethods: () => fetchAPI('/api/schema/checkpoint-methods'),
};

// ============ Graph API ============

export const graphAPI = {
  getGraph: () => fetchAPI('/api/graph'),
  
  getStats: () => fetchAPI('/api/graph/stats'),
  
  getNodes: (type?: string) => {
    const query = type ? `?type=${type}` : '';
    return fetchAPI(`/api/graph/nodes${query}`);
  },
  
  getNode: (id: string) => fetchAPI(`/api/graph/nodes/${id}`),
  
  createNode: (node: unknown) =>
    fetchAPI('/api/graph/nodes', {
      method: 'POST',
      body: JSON.stringify(node),
    }),
  
  updateNode: (id: string, updates: unknown) =>
    fetchAPI(`/api/graph/nodes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),
  
  deleteNode: (id: string) =>
    fetchAPI(`/api/graph/nodes/${id}`, {
      method: 'DELETE',
    }),
  
  getEdges: (type?: string) => {
    const query = type ? `?type=${type}` : '';
    return fetchAPI(`/api/graph/edges${query}`);
  },
  
  createEdge: (edge: unknown) =>
    fetchAPI('/api/graph/edges', {
      method: 'POST',
      body: JSON.stringify(edge),
    }),
  
  deleteEdge: (id: string) =>
    fetchAPI(`/api/graph/edges/${id}`, {
      method: 'DELETE',
    }),
  
  getSubgraph: (centerId: string, depth: number = 2) =>
    fetchAPI(`/api/graph/subgraph/${centerId}?depth=${depth}`),
  
  getConnectedNodes: (id: string, direction: string = 'both') =>
    fetchAPI(`/api/graph/nodes/${id}/connected?direction=${direction}`),
};

// ============ Patterns API ============

export interface PatternCheckpoint {
  id: string;
  pattern_id: string;
  name: string;
  name_ko?: string;
  description?: string;
  description_ko?: string;
  check_method: string;
  target_field?: string;
  pass_criteria?: string;
  pass_criteria_ko?: string;
  is_optional: boolean;
  is_default_enabled: boolean;
  display_order: number;
}

export interface Pattern {
  id: string;
  name: string;
  name_ko?: string;
  description?: string;
  description_ko?: string;
  parameters_schema?: Record<string, unknown>;
  checkpoints: PatternCheckpoint[];
}

export interface PatternListItem {
  id: string;
  name: string;
  name_ko?: string;
  description?: string;
  description_ko?: string;
  checkpoint_count: number;
}

export interface EvidenceType {
  id: string;
  name: string;
  name_ko?: string;
  description?: string;
  expected_format?: string;
}

export const patternsAPI = {
  getPatterns: () => fetchAPI<PatternListItem[]>('/api/patterns'),
  
  getPattern: (id: string) => fetchAPI<Pattern>(`/api/patterns/${id}`),
  
  getCheckpoints: (patternId: string) => 
    fetchAPI<PatternCheckpoint[]>(`/api/patterns/${patternId}/checkpoints`),
  
  getEvidenceTypes: () => fetchAPI<EvidenceType[]>('/api/patterns/evidence-types/'),
};

// ============ RCM API ============

export interface RCMStructureResult {
  matchedPattern?: {
    id: string;
    name: string;
    name_ko?: string;
    confidence: number;
    reasoning?: string;
  };
  extractedParameters?: Record<string, unknown>;
  process: { name: string; department?: string };
  risk: {
    description: string;
    category?: string;
    likelihood?: string;
    impact?: string;
    level?: string;
  };
  control: { 
    description: string; 
    name?: string;
    nature?: string; 
    frequency?: string;
    automationLevel?: string;
  };
  checkpoints: Array<{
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
  }>;
  requiredEvidence: Array<{
    evidence_type_id?: string;
    name: string;
    description?: string;
    is_required: boolean;
  }>;
  overallConfidence: number;
  previewGraph?: {
    nodes: Array<{ id: string; type: string; label: string }>;
    edges: Array<{ from: string; to: string; type: string }>;
  };
}

export interface RCMSaveRequest {
  id?: string;
  name: string;
  description?: string;
  objective?: string;
  control_type?: string;
  frequency?: string;
  automation_level?: string;
  pattern_id?: string;
  pattern_parameters?: Record<string, unknown>;
  process_name?: string;
  risk_description?: string;
  risk_category?: string;
  risk_level?: string;
  department?: string;
  owner?: string;
  checkpoints: Array<{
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
  }>;
  required_evidences: Array<{
    evidence_type_id?: string;
    name: string;
    description?: string;
    is_required: boolean;
  }>;
  original_input?: string;
  llm_analysis?: Record<string, unknown>;
}

export interface RCMSaveResponse {
  success: boolean;
  rcmId: string;
  nodesCreated: number;
  edgesCreated: number;
  message: string;
}

export interface RCMListItem {
  id: string;
  name: string;
  description?: string;
  objective?: string;
  control_type?: string;
  frequency?: string;
  automation_level?: string;
  pattern_id?: string;
  pattern_name?: string;
  process_name?: string;
  risk_description?: string;
  risk_category?: string;
  risk_level?: string;
  department?: string;
  owner?: string;
  status: string;
  checkpoints: Array<{ id: string; name: string; check_method: string; is_enabled: boolean }>;
  required_evidences: Array<{ id: string; name: string; is_required: boolean }>;
  created_at?: string;
}

export const rcmAPI = {
  structure: (text: string, processId?: string) =>
    fetchAPI<RCMStructureResult>('/api/rcm/structure', {
      method: 'POST',
      body: JSON.stringify({ text, processId }),
    }),
  
  save: (data: RCMSaveRequest) =>
    fetchAPI<RCMSaveResponse>('/api/rcm/save', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  
  list: (status?: string, patternId?: string) => {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (patternId) params.append('pattern_id', patternId);
    const query = params.toString();
    return fetchAPI<RCMListItem[]>(`/api/rcm${query ? `?${query}` : ''}`);
  },
  
  get: (id: string) => fetchAPI<RCMListItem>(`/api/rcm/${id}`),
  
  delete: (id: string) => fetchAPI<{ success: boolean; message: string }>(`/api/rcm/${id}`, {
    method: 'DELETE',
  }),
};

// ============ Agent API ============

export const agentAPI = {
  chat: (message: string, context: unknown = {}, conversationId?: string) =>
    fetchAPI('/api/agent/chat', {
      method: 'POST',
      body: JSON.stringify({ message, context, conversationId }),
    }),
  
  getContext: (rcmId: string) => fetchAPI(`/api/agent/context/${rcmId}`),
  
  clearHistory: (conversationId: string) =>
    fetchAPI('/api/agent/clear-history', {
      method: 'POST',
      body: JSON.stringify({ conversationId }),
    }),
};

// ============ Health Check ============

export const healthAPI = {
  check: () => fetchAPI('/health'),
};

export default {
  schema: schemaAPI,
  graph: graphAPI,
  rcm: rcmAPI,
  patterns: patternsAPI,
  agent: agentAPI,
  health: healthAPI,
};
