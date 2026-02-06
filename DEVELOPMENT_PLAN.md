# 온톨로지 기반 내부통제 플랫폼 - 상세 개발 계획서

---

## 1. 프로젝트 개요

### 1.1 목표

"화면에서 대표 온톨로지 스키마를 정의하고, RCM 시나리오를 업로드하면 LLM이 온톨로지 Layer를 거쳐서 그래프화가 잘 되고, Agent가 그 그래프를 제대로 이해할 수 있는지"를 검증하는 MVP 구현

### 1.2 핵심 가치

- **패턴 상속**: RCM 온보딩 부담 90% 감소
- **맥락 조립**: Agent가 그래프를 탐색하며 검증 전략을 자동 조립
- **영향 전파**: 통제 실패 시 연쇄 분석 자동화 (추후 구현)

### 1.3 기술 스택

| Layer | 기술 |
|-------|------|
| **Frontend** | Next.js 16 + React 19 (기존 유지) |
| **Backend** | Python 3.11+ + FastAPI |
| **LLM** | OpenAI GPT-4 |
| **Graph Storage** | 인메모리 (추후 Neo4j 마이그레이션 가능) |
| **State Management** | React useState/useContext (프론트엔드) |

---

## 2. 구현 순서

```
Step 1: 온톨로지 스키마 정의 UI
    └── 노드 타입/관계 타입/패턴/CheckPoint 정의 화면
    
Step 2: 백엔드 API 기반 구축  
    └── FastAPI 서버 + 스키마 CRUD API + 인메모리 그래프
    
Step 3: RCM 업로드 → 그래프 변환
    └── LLM 기반 RCM 구조화 + 그래프 시각화
    
Step 4: Agent 그래프 활용
    └── 단일 Agent가 그래프를 탐색하며 응답 생성
```

---

## 3. Step 1: 온톨로지 스키마 정의 UI

### 3.1 새로운 페이지/컴포넌트 구조

```
frontend/
├── app/
│   └── ontology/
│       └── schema/
│           └── page.tsx           # NEW: 스키마 정의 페이지
│
├── components/
│   └── schema/
│       ├── schema-editor.tsx      # 스키마 편집 메인 컴포넌트
│       ├── node-type-card.tsx     # 노드 타입 카드
│       ├── relation-type-list.tsx # 관계 타입 목록
│       ├── pattern-library.tsx    # 패턴 라이브러리
│       ├── pattern-editor.tsx     # 패턴 상세 편집
│       └── checkpoint-list.tsx    # CheckPoint 목록
│
├── lib/
│   └── schema-types.ts            # NEW: 스키마 관련 타입 정의
```

### 3.2 스키마 정의 화면 UI 구성

```
┌─────────────────────────────────────────────────────────────────┐
│  Ontology Schema Editor                          [Save] [Reset] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─── Node Types ────────────────────────────────────────────┐  │
│  │ [+] Add Node Type                                         │  │
│  │                                                           │  │
│  │  ◉ Process     ◉ Risk      ◉ Control   ◉ Pattern        │  │
│  │  ◉ CheckPoint  ◉ Evidence  ◉ Sample    ◉ EvidenceType   │  │
│  │                                                           │  │
│  │  Selected: Pattern                                        │  │
│  │  ├─ id: string (auto)                                     │  │
│  │  ├─ name: string (required)                               │  │
│  │  ├─ description: string                                   │  │
│  │  ├─ parameters: ParameterSchema[]                         │  │
│  │  └─ default_checkpoints: string[] (CheckPoint IDs)        │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌─── Relationship Types ────────────────────────────────────┐  │
│  │ [+] Add Relationship                                      │  │
│  │                                                           │  │
│  │ Process ──[HAS_RISK]──> Risk                              │  │
│  │ Risk ──[MITIGATED_BY]──> Control                          │  │
│  │ Control ──[INSTANTIATES]──> Pattern                       │  │
│  │ Control ──[HAS_CHECKPOINT]──> CheckPoint                  │  │
│  │ Control ──[REQUIRES_EVIDENCE]──> EvidenceType             │  │
│  │ Sample ──[EVIDENCED_BY]──> Evidence                       │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌─── Pattern Library ───────────────────────────────────────┐  │
│  │ [+ Create Pattern]                                        │  │
│  │                                                           │  │
│  │ ┌─ P-001: N-Way Matching ─────────────────────────────┐   │  │
│  │ │ 대사 대상 문서 간 특정 필드 값을 비교 검증           │   │  │
│  │ │ Parameters: source_docs[], match_fields[], tolerance │   │  │
│  │ │ CheckPoints: 금액대사, 존재확인, 일자비교            │   │  │
│  │ └─────────────────────────────────────────────────────┘   │  │
│  │                                                           │  │
│  │ ┌─ P-002: 승인/결재 확인 ─────────────────────────────┐   │  │
│  │ │ 승인자의 존재와 권한 적정성을 확인                   │   │  │
│  │ │ Parameters: approval_level, required_signers         │   │  │
│  │ │ CheckPoints: 권한확인, 존재확인                      │   │  │
│  │ └─────────────────────────────────────────────────────┘   │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌─── CheckPoint Methods ────────────────────────────────────┐  │
│  │ [+ Add Method]                                            │  │
│  │                                                           │  │
│  │ • 금액대사 (amount_matching)                              │  │
│  │   - 지정된 문서 간 금액 비교, tolerance 적용              │  │
│  │                                                           │  │
│  │ • 존재확인 (existence_check)                              │  │
│  │   - 필수 필드/문서의 존재 여부 확인                       │  │
│  │                                                           │  │
│  │ • 일자비교 (date_comparison)                              │  │
│  │   - 날짜 순서/범위 검증                                   │  │
│  │                                                           │  │
│  │ • 권한확인 (authority_check)                              │  │
│  │   - 승인자가 기준에 부합하는지 확인                       │  │
│  │                                                           │  │
│  │ • 분석적검토 (analytical_review)                          │  │
│  │   - 기간 간 또는 예산 대비 변동 분석                      │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3.3 스키마 타입 정의 (lib/schema-types.ts)

```typescript
// 노드 타입 정의
export interface NodeTypeDefinition {
  id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
  properties: PropertyDefinition[];
}

export interface PropertyDefinition {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'enum' | 'array' | 'object';
  required: boolean;
  enumValues?: string[];
  description?: string;
}

// 관계 타입 정의
export interface RelationTypeDefinition {
  id: string;
  name: string;
  sourceType: string;
  targetType: string;
  description?: string;
}

// 패턴 정의
export interface PatternDefinition {
  id: string;
  name: string;
  description: string;
  parameters: PatternParameter[];
  defaultCheckpoints: string[];
  requiredEvidenceTypes: string[];
}

export interface PatternParameter {
  name: string;
  type: 'string' | 'number' | 'string[]' | 'number[]';
  required: boolean;
  description: string;
  defaultValue?: unknown;
}

// CheckPoint 메서드 정의
export interface CheckPointMethod {
  id: string;
  name: string;
  description: string;
  requiredInputs: string[];
  outputType: 'pass_fail' | 'score' | 'value';
}

// 전체 스키마
export interface OntologySchema {
  version: string;
  nodeTypes: NodeTypeDefinition[];
  relationTypes: RelationTypeDefinition[];
  patterns: PatternDefinition[];
  checkpointMethods: CheckPointMethod[];
}
```

### 3.4 사이드바 네비게이션 업데이트

```typescript
// components/platform/sidebar.tsx
const navItems = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/ontology", icon: Network, label: "Ontology Graph" },
  { href: "/ontology/schema", icon: Database, label: "Schema Editor" },  // NEW
  { href: "/rcm", icon: FileStack, label: "RCM Manager" },
  { href: "/agent", icon: Bot, label: "AI Agent" },
  { href: "/settings", icon: Settings, label: "Settings" },
];
```

---

## 4. Step 2: 백엔드 API 구축

### 4.1 디렉토리 구조

```
backend/
├── main.py                    # FastAPI 앱 진입점
├── config.py                  # 설정 (환경변수, API Key 등)
├── requirements.txt           # Python 의존성
│
├── api/
│   ├── __init__.py
│   ├── router.py              # API 라우터 통합
│   ├── schema.py              # 온톨로지 스키마 CRUD
│   ├── graph.py               # 그래프 데이터 CRUD
│   ├── rcm.py                 # RCM 업로드/구조화
│   └── agent.py               # Agent 실행 API
│
├── services/
│   ├── __init__.py
│   ├── llm_service.py         # OpenAI GPT-4 호출
│   ├── graph_service.py       # 인메모리 그래프 관리
│   ├── schema_service.py      # 스키마 관리 로직
│   └── agent_service.py       # 단일 Agent 로직
│
├── models/
│   ├── __init__.py
│   ├── schema.py              # 스키마 Pydantic 모델
│   ├── graph.py               # 그래프 노드/엣지 모델
│   ├── rcm.py                 # RCM 관련 모델
│   └── agent.py               # Agent 관련 모델
│
└── data/
    ├── default_schema.json    # 기본 온톨로지 스키마
    └── default_patterns.json  # 기본 패턴 라이브러리
```

### 4.2 주요 API 엔드포인트

#### 스키마 API

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/schema` | 현재 스키마 전체 조회 |
| PUT | `/api/schema` | 스키마 전체 업데이트 |
| GET | `/api/schema/node-types` | 노드 타입 목록 조회 |
| POST | `/api/schema/node-types` | 노드 타입 추가 |
| PUT | `/api/schema/node-types/{id}` | 노드 타입 수정 |
| DELETE | `/api/schema/node-types/{id}` | 노드 타입 삭제 |
| GET | `/api/schema/patterns` | 패턴 목록 조회 |
| POST | `/api/schema/patterns` | 패턴 추가 |
| PUT | `/api/schema/patterns/{id}` | 패턴 수정 |
| DELETE | `/api/schema/patterns/{id}` | 패턴 삭제 |

#### 그래프 API

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/graph` | 전체 그래프 데이터 조회 |
| GET | `/api/graph/nodes` | 노드 목록 조회 (필터 가능) |
| POST | `/api/graph/nodes` | 노드 추가 |
| PUT | `/api/graph/nodes/{id}` | 노드 수정 |
| DELETE | `/api/graph/nodes/{id}` | 노드 삭제 |
| GET | `/api/graph/edges` | 엣지 목록 조회 |
| POST | `/api/graph/edges` | 엣지 추가 |
| DELETE | `/api/graph/edges/{id}` | 엣지 삭제 |

#### RCM API

| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/api/rcm/upload` | RCM 파일(Excel) 업로드 |
| POST | `/api/rcm/structure` | 자연어 RCM을 구조화 (LLM) |
| POST | `/api/rcm/batch-structure` | 여러 RCM 일괄 구조화 |
| POST | `/api/rcm/save` | 구조화된 RCM을 그래프에 저장 |

#### Agent API

| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/api/agent/chat` | Agent와 대화 |
| GET | `/api/agent/context/{rcm_id}` | 특정 RCM의 그래프 컨텍스트 조회 |
| POST | `/api/agent/execute-checkpoint` | CheckPoint 실행 (데모) |

### 4.3 데이터 모델 (Pydantic)

```python
# models/schema.py
from pydantic import BaseModel
from typing import Optional, List, Any

class PropertyDefinition(BaseModel):
    name: str
    type: str  # string, number, boolean, date, enum, array, object
    required: bool = False
    enum_values: Optional[List[str]] = None
    description: Optional[str] = None

class NodeTypeDefinition(BaseModel):
    id: str
    name: str
    description: str
    color: str
    icon: str
    properties: List[PropertyDefinition]

class RelationTypeDefinition(BaseModel):
    id: str
    name: str
    source_type: str
    target_type: str
    description: Optional[str] = None

class PatternParameter(BaseModel):
    name: str
    type: str
    required: bool
    description: str
    default_value: Optional[Any] = None

class PatternDefinition(BaseModel):
    id: str
    name: str
    description: str
    parameters: List[PatternParameter]
    default_checkpoints: List[str]
    required_evidence_types: List[str]

class CheckPointMethod(BaseModel):
    id: str
    name: str
    description: str
    required_inputs: List[str]
    output_type: str  # pass_fail, score, value

class OntologySchema(BaseModel):
    version: str
    node_types: List[NodeTypeDefinition]
    relation_types: List[RelationTypeDefinition]
    patterns: List[PatternDefinition]
    checkpoint_methods: List[CheckPointMethod]
```

```python
# models/graph.py
from pydantic import BaseModel
from typing import Optional, Dict, Any, List

class GraphNode(BaseModel):
    id: str
    type: str
    label: str
    properties: Dict[str, Any]
    created_at: str
    updated_at: Optional[str] = None

class GraphEdge(BaseModel):
    id: str
    source_id: str
    target_id: str
    type: str
    properties: Optional[Dict[str, Any]] = None
    created_at: str

class Graph(BaseModel):
    nodes: List[GraphNode]
    edges: List[GraphEdge]
```

### 4.4 인메모리 그래프 서비스

```python
# services/graph_service.py
from typing import Dict, List, Optional
from models.graph import GraphNode, GraphEdge, Graph

class InMemoryGraphService:
    def __init__(self):
        self.nodes: Dict[str, GraphNode] = {}
        self.edges: Dict[str, GraphEdge] = {}
    
    def add_node(self, node: GraphNode) -> GraphNode:
        self.nodes[node.id] = node
        return node
    
    def get_node(self, node_id: str) -> Optional[GraphNode]:
        return self.nodes.get(node_id)
    
    def get_nodes_by_type(self, node_type: str) -> List[GraphNode]:
        return [n for n in self.nodes.values() if n.type == node_type]
    
    def add_edge(self, edge: GraphEdge) -> GraphEdge:
        self.edges[edge.id] = edge
        return edge
    
    def get_connected_nodes(self, node_id: str, direction: str = "both") -> List[GraphNode]:
        """특정 노드에 연결된 노드들을 반환"""
        connected_ids = set()
        
        for edge in self.edges.values():
            if direction in ["outgoing", "both"] and edge.source_id == node_id:
                connected_ids.add(edge.target_id)
            if direction in ["incoming", "both"] and edge.target_id == node_id:
                connected_ids.add(edge.source_id)
        
        return [self.nodes[nid] for nid in connected_ids if nid in self.nodes]
    
    def get_subgraph(self, center_node_id: str, depth: int = 2) -> Graph:
        """특정 노드 중심으로 depth만큼의 서브그래프 반환"""
        visited = set()
        to_visit = [(center_node_id, 0)]
        result_nodes = []
        result_edges = []
        
        while to_visit:
            current_id, current_depth = to_visit.pop(0)
            if current_id in visited or current_depth > depth:
                continue
            
            visited.add(current_id)
            if current_id in self.nodes:
                result_nodes.append(self.nodes[current_id])
            
            for edge in self.edges.values():
                if edge.source_id == current_id:
                    result_edges.append(edge)
                    if edge.target_id not in visited:
                        to_visit.append((edge.target_id, current_depth + 1))
                elif edge.target_id == current_id:
                    result_edges.append(edge)
                    if edge.source_id not in visited:
                        to_visit.append((edge.source_id, current_depth + 1))
        
        return Graph(nodes=result_nodes, edges=result_edges)
    
    def to_graph(self) -> Graph:
        return Graph(
            nodes=list(self.nodes.values()),
            edges=list(self.edges.values())
        )
```

---

## 5. Step 3: RCM 업로드 → 그래프 변환

### 5.1 LLM 구조화 프로세스

```
1. 사용자가 RCM 시나리오 입력 (자연어 또는 Excel)
      ↓
2. Backend API가 현재 온톨로지 스키마 + 패턴 라이브러리를 LLM에 전달
      ↓
3. LLM이 시나리오를 분석하여:
   - 적절한 Pattern 매칭 (유사도 점수 포함)
   - 파라미터 추출
   - CheckPoint 목록 생성
   - 필요 Evidence 타입 식별
   - 관련 Risk/Process 식별
      ↓
4. 구조화된 결과를 JSON으로 반환
      ↓
5. 프론트엔드에서 그래프 프리뷰 표시
      ↓
6. 사용자 검토/수정 후 저장 API 호출
      ↓
7. 그래프에 노드/엣지 추가
```

### 5.2 LLM 서비스 구현

```python
# services/llm_service.py
import openai
from typing import Dict, Any
from models.schema import OntologySchema
from config import settings

class LLMService:
    def __init__(self):
        openai.api_key = settings.OPENAI_API_KEY
        self.model = "gpt-4"
    
    async def structure_rcm(
        self, 
        rcm_text: str, 
        schema: OntologySchema
    ) -> Dict[str, Any]:
        """RCM 자연어를 구조화된 형태로 변환"""
        
        prompt = self._build_structure_prompt(rcm_text, schema)
        
        response = await openai.ChatCompletion.acreate(
            model=self.model,
            messages=[
                {"role": "system", "content": self._get_system_prompt()},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
            response_format={"type": "json_object"}
        )
        
        return response.choices[0].message.content
    
    def _get_system_prompt(self) -> str:
        return """You are an expert in internal controls and SOX compliance.
Your task is to analyze RCM (Risk Control Matrix) descriptions and structure them
according to the provided ontology schema.

You must return valid JSON with the following structure:
{
  "matched_pattern": {
    "id": "pattern-id",
    "confidence": 0.0-1.0,
    "reasoning": "why this pattern matches"
  },
  "extracted_parameters": {
    "param_name": "value"
  },
  "process": {
    "name": "process name",
    "department": "department"
  },
  "risk": {
    "description": "risk description",
    "category": "Financial|Operational|Compliance|Strategic",
    "likelihood": "Low|Medium|High",
    "impact": "Low|Medium|High"
  },
  "control": {
    "description": "control description",
    "nature": "Preventive|Detective",
    "frequency": "Daily|Weekly|Monthly|Quarterly|Annually",
    "automation_level": "Manual|IT-Dependent|Automated"
  },
  "checkpoints": [
    {
      "method": "checkpoint method id",
      "description": "specific check to perform",
      "pass_criteria": "criteria for pass"
    }
  ],
  "required_evidence": [
    {
      "type": "evidence type",
      "description": "what this evidence should contain"
    }
  ],
  "overall_confidence": 0.0-1.0
}"""
    
    def _build_structure_prompt(self, rcm_text: str, schema: OntologySchema) -> str:
        patterns_desc = "\n".join([
            f"- {p.id}: {p.name} - {p.description}"
            for p in schema.patterns
        ])
        
        checkpoint_methods = "\n".join([
            f"- {m.id}: {m.name} - {m.description}"
            for m in schema.checkpoint_methods
        ])
        
        return f"""## Available Patterns:
{patterns_desc}

## Available CheckPoint Methods:
{checkpoint_methods}

## RCM Description to Structure:
{rcm_text}

Please analyze this RCM and return the structured JSON."""
```

### 5.3 RCM 구조화 API

```python
# api/rcm.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from services.llm_service import LLMService
from services.schema_service import SchemaService
from services.graph_service import GraphService

router = APIRouter(prefix="/api/rcm", tags=["RCM"])

class RCMStructureRequest(BaseModel):
    text: str
    process_id: Optional[str] = None

class RCMStructureResponse(BaseModel):
    matched_pattern: dict
    extracted_parameters: dict
    process: dict
    risk: dict
    control: dict
    checkpoints: List[dict]
    required_evidence: List[dict]
    overall_confidence: float
    preview_graph: dict  # 프리뷰용 그래프 데이터

@router.post("/structure", response_model=RCMStructureResponse)
async def structure_rcm(request: RCMStructureRequest):
    """자연어 RCM을 구조화"""
    llm_service = LLMService()
    schema_service = SchemaService()
    
    schema = schema_service.get_schema()
    result = await llm_service.structure_rcm(request.text, schema)
    
    # 프리뷰 그래프 생성
    preview_graph = _build_preview_graph(result)
    result["preview_graph"] = preview_graph
    
    return result

class RCMSaveRequest(BaseModel):
    structure: dict  # structure API의 응답 데이터

@router.post("/save")
async def save_rcm(request: RCMSaveRequest):
    """구조화된 RCM을 그래프에 저장"""
    graph_service = GraphService()
    
    # 노드 생성
    nodes_created = []
    edges_created = []
    
    # Process 노드 (기존이면 연결만, 새로우면 생성)
    # Risk 노드
    # Control 노드
    # CheckPoint 노드들
    # ... 구현
    
    return {
        "success": True,
        "nodes_created": len(nodes_created),
        "edges_created": len(edges_created)
    }
```

### 5.4 프론트엔드 RCM 구조화 모달 수정

기존 `rcm-structure-modal.tsx`를 백엔드 API와 연동하도록 수정:

```typescript
// components/rcm/rcm-structure-modal.tsx (수정 버전)

const handleStructure = async () => {
  if (!input.trim()) return;
  setIsProcessing(true);

  try {
    const response = await fetch('/api/rcm/structure', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: input.trim() })
    });
    
    const data = await response.json();
    setResult(data);
    setStep("preview");
  } catch (error) {
    console.error('Structure failed:', error);
  } finally {
    setIsProcessing(false);
  }
};

const handleSave = async () => {
  try {
    await fetch('/api/rcm/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ structure: result })
    });
    
    setStep("saved");
    // 그래프 새로고침 트리거
    onGraphUpdate?.();
  } catch (error) {
    console.error('Save failed:', error);
  }
};
```

---

## 6. Step 4: Agent 그래프 활용

### 6.1 Agent 동작 방식

```
1. 사용자 질문 수신
      ↓
2. 현재 선택된 컨텍스트 확인 (RCM, Sample 등)
      ↓
3. 그래프에서 관련 서브그래프 추출
   - 선택된 RCM의 CheckPoints
   - 연결된 Risk, Process, Control
   - 관련 Evidence 상태
   - Pattern 정보
      ↓
4. 그래프 컨텍스트 + 사용자 질문을 LLM에 전달
      ↓
5. LLM이 그래프 기반으로 응답 생성
   - 관련 노드 참조
   - CheckPoint 기반 검증 제안
   - 영향 분석 (연결된 노드 탐색)
      ↓
6. 응답 반환 (필요시 그래프 업데이트 제안 포함)
```

### 6.2 Agent 서비스 구현

```python
# services/agent_service.py
from typing import Dict, Any, List, Optional
from services.llm_service import LLMService
from services.graph_service import GraphService
from models.graph import Graph

class AgentService:
    def __init__(self):
        self.llm = LLMService()
        self.graph = GraphService()
    
    async def chat(
        self,
        message: str,
        context: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Agent와 대화"""
        
        # 1. 컨텍스트에서 관련 그래프 추출
        graph_context = self._build_graph_context(context)
        
        # 2. LLM 호출
        response = await self._call_llm(message, graph_context)
        
        # 3. 응답 파싱 및 그래프 업데이트 제안 추출
        parsed = self._parse_response(response)
        
        return {
            "message": parsed["message"],
            "referenced_nodes": parsed["referenced_nodes"],
            "suggested_actions": parsed["suggested_actions"],
            "graph_updates": parsed.get("graph_updates")
        }
    
    def _build_graph_context(self, context: Dict[str, Any]) -> str:
        """컨텍스트 기반 그래프 정보 추출"""
        
        rcm_id = context.get("selected_rcm")
        if not rcm_id:
            # 전체 그래프 요약
            return self._summarize_full_graph()
        
        # 특정 RCM 중심 서브그래프
        subgraph = self.graph.get_subgraph(rcm_id, depth=2)
        return self._format_subgraph(subgraph)
    
    def _format_subgraph(self, graph: Graph) -> str:
        """그래프를 LLM이 이해하기 쉬운 형태로 포맷"""
        
        lines = ["## Current Graph Context\n"]
        
        # 노드 타입별 그룹핑
        nodes_by_type = {}
        for node in graph.nodes:
            if node.type not in nodes_by_type:
                nodes_by_type[node.type] = []
            nodes_by_type[node.type].append(node)
        
        for node_type, nodes in nodes_by_type.items():
            lines.append(f"\n### {node_type}s:")
            for node in nodes:
                lines.append(f"- {node.id}: {node.label}")
                if node.type == "CheckPoint":
                    lines.append(f"  Method: {node.properties.get('method')}")
                    lines.append(f"  Status: {node.properties.get('status', 'pending')}")
        
        # 관계
        lines.append("\n### Relationships:")
        for edge in graph.edges:
            lines.append(f"- ({edge.source_id}) --[{edge.type}]--> ({edge.target_id})")
        
        return "\n".join(lines)
    
    async def _call_llm(self, message: str, graph_context: str) -> str:
        """LLM 호출"""
        
        system_prompt = """You are an AI assistant for an internal control platform.
You have access to an ontology graph that represents the organization's 
risk and control structure.

When answering questions:
1. Reference specific nodes in the graph using their IDs
2. Explain relationships between controls, risks, and processes
3. Suggest checkpoints to execute when relevant
4. Identify potential gaps or issues based on the graph structure

Format your response with clear sections and reference node IDs in [brackets]."""
        
        user_prompt = f"""{graph_context}

## User Question:
{message}

Please provide a helpful response based on the graph context above."""
        
        response = await self.llm.chat(system_prompt, user_prompt)
        return response
```

### 6.3 Agent API

```python
# api/agent.py
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from services.agent_service import AgentService

router = APIRouter(prefix="/api/agent", tags=["Agent"])

class ChatRequest(BaseModel):
    message: str
    context: Dict[str, Any] = {}  # selected_rcm, selected_sample 등

class ChatResponse(BaseModel):
    message: str
    referenced_nodes: List[str]
    suggested_actions: List[Dict[str, Any]]
    graph_updates: Optional[Dict[str, Any]] = None

@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Agent와 대화"""
    agent = AgentService()
    response = await agent.chat(request.message, request.context)
    return response

@router.get("/context/{rcm_id}")
async def get_context(rcm_id: str):
    """특정 RCM의 그래프 컨텍스트 조회"""
    graph_service = GraphService()
    subgraph = graph_service.get_subgraph(rcm_id, depth=2)
    
    return {
        "rcm_id": rcm_id,
        "nodes": [n.dict() for n in subgraph.nodes],
        "edges": [e.dict() for e in subgraph.edges],
        "summary": _build_summary(subgraph)
    }
```

### 6.4 프론트엔드 Agent 연동

```typescript
// components/agent/agent-chat.tsx (수정 버전)

const handleSendMessage = async (content: string) => {
  const userMessage: AgentMessage = {
    id: `msg-${Date.now()}`,
    role: "user",
    content,
    timestamp: new Date().toISOString(),
  };

  setMessages((prev) => [...prev, userMessage]);
  setIsTyping(true);

  try {
    const response = await fetch('/api/agent/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: content,
        context: {
          selected_rcm: selectedRCM,
          selected_sample: selectedSample
        }
      })
    });

    const data = await response.json();

    const assistantMessage: AgentMessage = {
      id: `msg-${Date.now() + 1}`,
      role: "assistant",
      content: data.message,
      timestamp: new Date().toISOString(),
      graphUpdates: data.graph_updates,
      referencedNodes: data.referenced_nodes
    };

    setMessages((prev) => [...prev, assistantMessage]);
    
    // 그래프 업데이트가 있으면 적용
    if (data.graph_updates) {
      onGraphUpdate?.(data.graph_updates);
    }
  } catch (error) {
    console.error('Chat failed:', error);
  } finally {
    setIsTyping(false);
  }
};
```

---

## 7. 기본 데이터 (Default Schema & Patterns)

### 7.1 기본 온톨로지 스키마 (data/default_schema.json)

```json
{
  "version": "1.0.0",
  "node_types": [
    {
      "id": "Process",
      "name": "Process",
      "description": "업무 프로세스",
      "color": "#6366f1",
      "icon": "workflow",
      "properties": [
        {"name": "name", "type": "string", "required": true},
        {"name": "owner", "type": "string", "required": true},
        {"name": "department", "type": "string", "required": true},
        {"name": "description", "type": "string", "required": false}
      ]
    },
    {
      "id": "Risk",
      "name": "Risk",
      "description": "위험",
      "color": "#f43f5e",
      "icon": "alert-triangle",
      "properties": [
        {"name": "description", "type": "string", "required": true},
        {"name": "category", "type": "enum", "required": true, "enum_values": ["Financial", "Operational", "Compliance", "Strategic"]},
        {"name": "likelihood", "type": "enum", "required": true, "enum_values": ["Low", "Medium", "High"]},
        {"name": "impact", "type": "enum", "required": true, "enum_values": ["Low", "Medium", "High"]}
      ]
    },
    {
      "id": "Control",
      "name": "Control",
      "description": "통제활동",
      "color": "#10b981",
      "icon": "shield-check",
      "properties": [
        {"name": "description", "type": "string", "required": true},
        {"name": "nature", "type": "enum", "required": true, "enum_values": ["Preventive", "Detective"]},
        {"name": "frequency", "type": "enum", "required": true, "enum_values": ["Daily", "Weekly", "Monthly", "Quarterly", "Annually"]},
        {"name": "automation_level", "type": "enum", "required": true, "enum_values": ["Manual", "IT-Dependent", "Automated"]},
        {"name": "owner", "type": "string", "required": true}
      ]
    },
    {
      "id": "Pattern",
      "name": "Pattern",
      "description": "통제 패턴 템플릿",
      "color": "#8b5cf6",
      "icon": "puzzle",
      "properties": [
        {"name": "name", "type": "string", "required": true},
        {"name": "description", "type": "string", "required": true},
        {"name": "parameters", "type": "object", "required": true}
      ]
    },
    {
      "id": "CheckPoint",
      "name": "CheckPoint",
      "description": "검증 항목",
      "color": "#06b6d4",
      "icon": "check-circle",
      "properties": [
        {"name": "description", "type": "string", "required": true},
        {"name": "method", "type": "string", "required": true},
        {"name": "pass_criteria", "type": "string", "required": true},
        {"name": "status", "type": "enum", "required": false, "enum_values": ["pending", "pass", "fail"]}
      ]
    },
    {
      "id": "EvidenceType",
      "name": "EvidenceType",
      "description": "증빙 유형",
      "color": "#f59e0b",
      "icon": "file-text",
      "properties": [
        {"name": "name", "type": "string", "required": true},
        {"name": "description", "type": "string", "required": false},
        {"name": "expected_format", "type": "enum", "required": false, "enum_values": ["PDF", "Excel", "Image", "Word"]}
      ]
    },
    {
      "id": "Sample",
      "name": "Sample",
      "description": "샘플",
      "color": "#ec4899",
      "icon": "layers",
      "properties": [
        {"name": "period", "type": "string", "required": true},
        {"name": "size", "type": "number", "required": true},
        {"name": "status", "type": "enum", "required": true, "enum_values": ["pending", "in_progress", "completed"]}
      ]
    },
    {
      "id": "Evidence",
      "name": "Evidence",
      "description": "증빙 문서",
      "color": "#14b8a6",
      "icon": "file",
      "properties": [
        {"name": "filename", "type": "string", "required": true},
        {"name": "file_type", "type": "string", "required": true},
        {"name": "upload_date", "type": "date", "required": true},
        {"name": "status", "type": "enum", "required": true, "enum_values": ["pending", "approved", "rejected"]}
      ]
    }
  ],
  "relation_types": [
    {"id": "HAS_RISK", "name": "HAS_RISK", "source_type": "Process", "target_type": "Risk"},
    {"id": "MITIGATED_BY", "name": "MITIGATED_BY", "source_type": "Risk", "target_type": "Control"},
    {"id": "INSTANTIATES", "name": "INSTANTIATES", "source_type": "Control", "target_type": "Pattern"},
    {"id": "HAS_CHECKPOINT", "name": "HAS_CHECKPOINT", "source_type": "Control", "target_type": "CheckPoint"},
    {"id": "REQUIRES_EVIDENCE", "name": "REQUIRES_EVIDENCE", "source_type": "Control", "target_type": "EvidenceType"},
    {"id": "HAS_SAMPLE", "name": "HAS_SAMPLE", "source_type": "Control", "target_type": "Sample"},
    {"id": "EVIDENCED_BY", "name": "EVIDENCED_BY", "source_type": "Sample", "target_type": "Evidence"}
  ],
  "checkpoint_methods": [
    {
      "id": "amount_matching",
      "name": "금액대사",
      "description": "지정된 문서 간 금액을 비교하여 차이가 허용 오차 이내인지 확인",
      "required_inputs": ["source_amounts", "tolerance"],
      "output_type": "pass_fail"
    },
    {
      "id": "existence_check",
      "name": "존재확인",
      "description": "필수 필드나 문서가 존재하는지 확인",
      "required_inputs": ["target_fields"],
      "output_type": "pass_fail"
    },
    {
      "id": "date_comparison",
      "name": "일자비교",
      "description": "날짜의 순서나 범위가 적절한지 검증",
      "required_inputs": ["dates", "expected_order"],
      "output_type": "pass_fail"
    },
    {
      "id": "authority_check",
      "name": "권한확인",
      "description": "승인자가 권한 기준에 부합하는지 확인",
      "required_inputs": ["approver", "required_level"],
      "output_type": "pass_fail"
    },
    {
      "id": "analytical_review",
      "name": "분석적검토",
      "description": "기간 간 또는 예산 대비 변동을 분석",
      "required_inputs": ["current_value", "comparison_value", "threshold"],
      "output_type": "score"
    }
  ]
}
```

### 7.2 기본 패턴 라이브러리 (data/default_patterns.json)

```json
{
  "patterns": [
    {
      "id": "P-001",
      "name": "N-Way Matching",
      "description": "N개 문서 간 특정 필드 값을 대사하여 일치 여부를 검증",
      "parameters": [
        {"name": "source_docs", "type": "string[]", "required": true, "description": "대사 대상 문서 목록"},
        {"name": "match_fields", "type": "string[]", "required": true, "description": "비교할 필드 (금액, 수량 등)"},
        {"name": "tolerance", "type": "number", "required": false, "description": "허용 오차", "default_value": 0}
      ],
      "default_checkpoints": ["amount_matching", "existence_check", "date_comparison"],
      "required_evidence_types": ["대사보고서"]
    },
    {
      "id": "P-002",
      "name": "승인/결재 확인",
      "description": "승인자의 존재와 권한 적정성을 확인",
      "parameters": [
        {"name": "approval_level", "type": "string", "required": true, "description": "필요 승인 등급 (과장급, 부장급 등)"},
        {"name": "required_signers", "type": "number", "required": false, "description": "필요 서명자 수", "default_value": 1}
      ],
      "default_checkpoints": ["authority_check", "existence_check"],
      "required_evidence_types": ["승인문서", "결재내역"]
    },
    {
      "id": "P-003",
      "name": "기간 마감 검토",
      "description": "특정 기간 경계에서의 컷오프 적정성을 검증",
      "parameters": [
        {"name": "cutoff_date", "type": "string", "required": true, "description": "마감 기준일"},
        {"name": "grace_period_days", "type": "number", "required": false, "description": "유예 기간(일)", "default_value": 0}
      ],
      "default_checkpoints": ["date_comparison", "existence_check"],
      "required_evidence_types": ["마감보고서", "거래내역"]
    },
    {
      "id": "P-004",
      "name": "시스템 자동 통제",
      "description": "ERP 등 시스템의 자동 통제 설정이 올바르게 구성되어 있는지 확인",
      "parameters": [
        {"name": "system_name", "type": "string", "required": true, "description": "시스템명"},
        {"name": "control_settings", "type": "string[]", "required": true, "description": "확인할 설정 항목"}
      ],
      "default_checkpoints": ["existence_check"],
      "required_evidence_types": ["시스템설정 스크린샷", "설정변경이력"]
    },
    {
      "id": "P-005",
      "name": "분석적 검토",
      "description": "기간 간 또는 예산 대비 변동을 분석하여 이상 여부를 확인",
      "parameters": [
        {"name": "comparison_type", "type": "string", "required": true, "description": "비교 유형 (전기대비, 예산대비 등)"},
        {"name": "threshold_percent", "type": "number", "required": true, "description": "이상 판단 기준 (%)"}
      ],
      "default_checkpoints": ["analytical_review"],
      "required_evidence_types": ["분석보고서", "비교자료"]
    },
    {
      "id": "P-006",
      "name": "접근권한 통제",
      "description": "시스템 접근 권한 및 직무분리를 검증",
      "parameters": [
        {"name": "system_name", "type": "string", "required": true, "description": "대상 시스템"},
        {"name": "sod_rules", "type": "string[]", "required": false, "description": "직무분리 규칙"}
      ],
      "default_checkpoints": ["authority_check", "existence_check"],
      "required_evidence_types": ["권한목록", "SoD 검토보고서"]
    },
    {
      "id": "P-007",
      "name": "계정 조정",
      "description": "보조원장과 총계정원장 간 조정을 검증",
      "parameters": [
        {"name": "account_name", "type": "string", "required": true, "description": "대상 계정"},
        {"name": "reconciliation_frequency", "type": "string", "required": true, "description": "조정 주기"}
      ],
      "default_checkpoints": ["amount_matching", "existence_check"],
      "required_evidence_types": ["조정보고서", "원장내역"]
    }
  ]
}
```

---

## 8. 파일 변경 요약

### 8.1 신규 생성 파일

#### Backend
- `backend/main.py`
- `backend/config.py`
- `backend/requirements.txt`
- `backend/api/__init__.py`
- `backend/api/router.py`
- `backend/api/schema.py`
- `backend/api/graph.py`
- `backend/api/rcm.py`
- `backend/api/agent.py`
- `backend/services/__init__.py`
- `backend/services/llm_service.py`
- `backend/services/graph_service.py`
- `backend/services/schema_service.py`
- `backend/services/agent_service.py`
- `backend/models/__init__.py`
- `backend/models/schema.py`
- `backend/models/graph.py`
- `backend/models/rcm.py`
- `backend/models/agent.py`
- `backend/data/default_schema.json`
- `backend/data/default_patterns.json`

#### Frontend
- `frontend/app/ontology/schema/page.tsx`
- `frontend/components/schema/schema-editor.tsx`
- `frontend/components/schema/node-type-card.tsx`
- `frontend/components/schema/relation-type-list.tsx`
- `frontend/components/schema/pattern-library.tsx`
- `frontend/components/schema/pattern-editor.tsx`
- `frontend/components/schema/checkpoint-list.tsx`
- `frontend/lib/schema-types.ts`
- `frontend/lib/api.ts` (API 호출 유틸리티)

### 8.2 수정 파일

- `frontend/components/platform/sidebar.tsx` - 네비게이션 항목 추가
- `frontend/lib/ontology-types.ts` - Pattern, CheckPoint 타입 확장
- `frontend/app/ontology/page.tsx` - 백엔드 API 연동
- `frontend/components/rcm/rcm-structure-modal.tsx` - 백엔드 API 연동
- `frontend/components/agent/agent-chat.tsx` - 그래프 컨텍스트 활용
- `frontend/app/agent/page.tsx` - 백엔드 API 연동
- `frontend/next.config.mjs` - API 프록시 설정 (개발 환경)

---

## 9. 실행 환경 설정

### 9.1 Backend 환경변수 (.env)

```env
OPENAI_API_KEY=sk-your-api-key-here
ENVIRONMENT=development
DEBUG=true
CORS_ORIGINS=http://localhost:3000
```

### 9.2 Frontend 환경변수 (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 9.3 실행 방법

```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Frontend (별도 터미널)
cd frontend
pnpm install
pnpm dev
```

---

## 10. 향후 확장 계획

### Phase 2: 맥락 조립 고도화
- [ ] CheckPoint 실제 실행 로직 구현
- [ ] Evidence 파일 업로드 및 파싱
- [ ] LLM 기반 Evidence 분석

### Phase 3: 영향 전파
- [ ] 통제 실패 시 연쇄 영향 분석
- [ ] 보완통제 자동 탐색
- [ ] 커버리지 갭 분석 시각화

### Phase 4: 프로덕션 준비
- [ ] Neo4j 마이그레이션
- [ ] 사용자 인증/권한 관리
- [ ] 멀티테넌트 지원
- [ ] 감사 로그

---

*작성일: 2026년 2월*
*버전: 1.0.0*
