"""
Service for LLM (OpenAI) interactions
"""
import json
from typing import Dict, Any, Optional
from openai import AsyncOpenAI
from models.schema import OntologySchema
from config import settings


class LLMService:
    """Service for interacting with OpenAI LLM"""
    
    def __init__(self):
        self.client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY) if settings.OPENAI_API_KEY else None
        self.model = settings.OPENAI_MODEL
    
    async def structure_rcm(
        self,
        rcm_text: str,
        schema: OntologySchema
    ) -> Dict[str, Any]:
        """Structure an RCM from natural language using LLM"""
        
        if not self.client:
            # Return mock response if no API key
            return self._get_mock_structure_response(rcm_text)
        
        system_prompt = self._get_structure_system_prompt()
        user_prompt = self._build_structure_prompt(rcm_text, schema)
        
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=0.2,
                response_format={"type": "json_object"}
            )
            
            content = response.choices[0].message.content
            return json.loads(content)
        except Exception as e:
            print(f"LLM Error: {e}")
            return self._get_mock_structure_response(rcm_text)
    
    async def structure_rcm_with_patterns(
        self,
        rcm_text: str,
        patterns: list
    ) -> Dict[str, Any]:
        """Structure an RCM using pattern library from database"""
        
        if not self.client:
            # Return mock response if no API key
            return self._get_mock_structure_response_with_patterns(rcm_text, patterns)
        
        system_prompt = self._get_structure_with_patterns_system_prompt()
        user_prompt = self._build_structure_with_patterns_prompt(rcm_text, patterns)
        
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=0.2,
                response_format={"type": "json_object"}
            )
            
            content = response.choices[0].message.content
            return json.loads(content)
        except Exception as e:
            print(f"LLM Error: {e}")
            return self._get_mock_structure_response_with_patterns(rcm_text, patterns)
    
    async def chat(
        self,
        message: str,
        graph_context: str,
        conversation_history: list = None
    ) -> str:
        """Chat with the agent"""
        
        if not self.client:
            return self._get_mock_chat_response(message)
        
        system_prompt = self._get_agent_system_prompt()
        
        messages = [{"role": "system", "content": system_prompt}]
        
        if conversation_history:
            messages.extend(conversation_history)
        
        user_content = f"""## Graph Context:
{graph_context}

## User Message:
{message}

Please provide a helpful response based on the graph context above."""
        
        messages.append({"role": "user", "content": user_content})
        
        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=0.7,
            )
            
            return response.choices[0].message.content
        except Exception as e:
            print(f"LLM Error: {e}")
            return self._get_mock_chat_response(message)
    
    def _get_structure_system_prompt(self) -> str:
        return """You are an expert in internal controls and SOX compliance.
Your task is to analyze RCM (Risk Control Matrix) descriptions and structure them
according to the provided ontology schema.

You must return valid JSON with the following structure:
{
  "matchedPattern": {
    "id": "pattern-id",
    "name": "pattern name",
    "confidence": 0.0-1.0,
    "reasoning": "why this pattern matches"
  },
  "extractedParameters": {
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
    "automationLevel": "Manual|IT-Dependent|Automated"
  },
  "checkpoints": [
    {
      "method": "checkpoint method id",
      "description": "specific check to perform",
      "passCriteria": "criteria for pass"
    }
  ],
  "requiredEvidence": [
    {
      "type": "evidence type",
      "description": "what this evidence should contain"
    }
  ],
  "overallConfidence": 0.0-1.0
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
    
    def _get_agent_system_prompt(self) -> str:
        return """You are an AI assistant for an internal control platform.
You have access to an ontology graph that represents the organization's 
risk and control structure.

When answering questions:
1. Reference specific nodes in the graph using their IDs in [brackets]
2. Explain relationships between controls, risks, and processes
3. Suggest checkpoints to execute when relevant
4. Identify potential gaps or issues based on the graph structure
5. Be concise but thorough

Format your response clearly with sections when appropriate.
Use Korean when the user writes in Korean."""
    
    def _get_mock_structure_response(self, rcm_text: str) -> Dict[str, Any]:
        """Return a mock response for testing without API key"""
        return {
            "matchedPattern": {
                "id": "P-001",
                "name": "N-Way Matching",
                "confidence": 0.85,
                "reasoning": "RCM describes a reconciliation process involving document matching"
            },
            "extractedParameters": {
                "sourceDocs": ["매출원장", "출하내역"],
                "matchFields": ["금액", "수량"],
                "tolerance": 10000
            },
            "process": {
                "name": "매출채권 회수",
                "department": "재무팀"
            },
            "risk": {
                "description": rcm_text[:50] + "..." if len(rcm_text) > 50 else rcm_text,
                "category": "Financial",
                "likelihood": "Medium",
                "impact": "High"
            },
            "control": {
                "description": "문서 간 금액 대사 및 검토",
                "nature": "Detective",
                "frequency": "Monthly",
                "automationLevel": "Manual"
            },
            "checkpoints": [
                {
                    "method": "amount_matching",
                    "description": "매출원장과 출하내역 간 금액 일치 확인",
                    "passCriteria": "차이 1만원 이내"
                },
                {
                    "method": "existence_check",
                    "description": "필수 문서 존재 여부 확인",
                    "passCriteria": "모든 필수 문서 존재"
                }
            ],
            "requiredEvidence": [
                {"type": "대사보고서", "description": "월간 대사 검토 보고서"},
                {"type": "매출원장", "description": "해당 기간 매출원장"},
                {"type": "출하내역", "description": "해당 기간 출하내역"}
            ],
            "overallConfidence": 0.85
        }
    
    def _get_structure_with_patterns_system_prompt(self) -> str:
        return """You are an expert in internal controls and SOX compliance.
Your task is to analyze RCM (Risk Control Matrix) descriptions and match them
with existing control patterns from the pattern library.

You must return valid JSON with the following structure:
{
  "matchedPattern": {
    "id": "pattern-id (e.g., P-001)",
    "name": "pattern name",
    "name_ko": "Korean pattern name",
    "confidence": 0.0-1.0,
    "reasoning": "why this pattern matches"
  },
  "extractedParameters": {
    "param_name": "value extracted from the RCM text"
  },
  "process": {
    "name": "business process name",
    "department": "responsible department"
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
    "frequency": "Daily|Weekly|Monthly|Quarterly|Annually|Per Transaction",
    "automationLevel": "Manual|IT-Dependent|Automated"
  },
  "checkpoints": [
    {
      "id": "checkpoint id from pattern (e.g., CP-001-01)",
      "pattern_checkpoint_id": "same as id",
      "name": "checkpoint name",
      "name_ko": "Korean name",
      "check_method": "method id (e.g., amount_matching)",
      "description": "specific check to perform for this RCM",
      "passCriteria": "criteria for pass",
      "is_enabled": true/false (whether to use this checkpoint)
    }
  ],
  "requiredEvidence": [
    {
      "name": "evidence name",
      "description": "what this evidence should contain",
      "is_required": true/false
    }
  ],
  "overallConfidence": 0.0-1.0
}

Important:
- Match to the most appropriate pattern from the provided library
- Include ALL checkpoints from the matched pattern with is_enabled flag
- Set is_enabled=false for checkpoints that don't apply to this specific RCM
- Extract specific parameter values from the RCM text
- Return checkpoints with their original IDs from the pattern
"""

    def _build_structure_with_patterns_prompt(self, rcm_text: str, patterns: list) -> str:
        patterns_desc = []
        for p in patterns:
            cp_desc = "\n      ".join([
                f"- {cp['id']}: {cp['name']} ({cp['check_method']}) - {cp.get('description', '')}"
                for cp in p.get('checkpoints', [])
            ])
            patterns_desc.append(
                f"""### {p['id']}: {p['name']} ({p.get('name_ko', '')})
    Description: {p.get('description', '')}
    Description (KO): {p.get('description_ko', '')}
    Parameters: {json.dumps(p.get('parameters_schema', {}), ensure_ascii=False)}
    CheckPoints:
      {cp_desc}
"""
            )
        
        return f"""## Available Control Patterns:
{"".join(patterns_desc)}

## RCM Description to Analyze:
{rcm_text}

Please analyze this RCM, match it to the most appropriate pattern, and return the structured JSON.
Include all checkpoints from the matched pattern with is_enabled flag indicating whether each checkpoint applies to this specific RCM.
"""

    def _get_mock_structure_response_with_patterns(self, rcm_text: str, patterns: list) -> Dict[str, Any]:
        """Return a mock response for testing without API key, using actual patterns from DB"""
        
        # Default to first pattern if available
        matched_pattern = patterns[0] if patterns else None
        pattern_id = matched_pattern['id'] if matched_pattern else "P-001"
        pattern_name = matched_pattern['name'] if matched_pattern else "N-Way Matching"
        pattern_name_ko = matched_pattern.get('name_ko', '') if matched_pattern else "N-Way 대사"
        
        # Get checkpoints from matched pattern
        checkpoints = []
        if matched_pattern:
            for cp in matched_pattern.get('checkpoints', []):
                checkpoints.append({
                    "id": cp['id'],
                    "pattern_checkpoint_id": cp['id'],
                    "name": cp['name'],
                    "name_ko": cp.get('name_ko', ''),
                    "check_method": cp['check_method'],
                    "description": cp.get('description', ''),
                    "passCriteria": cp.get('pass_criteria', ''),
                    "is_enabled": cp.get('is_default_enabled', True),
                })
        else:
            checkpoints = [
                {
                    "id": "CP-001-01",
                    "pattern_checkpoint_id": "CP-001-01",
                    "name": "Amount Matching",
                    "name_ko": "금액 대사",
                    "check_method": "amount_matching",
                    "description": "문서 간 금액 일치 확인",
                    "passCriteria": "차이 1만원 이내",
                    "is_enabled": True,
                },
                {
                    "id": "CP-001-02",
                    "pattern_checkpoint_id": "CP-001-02",
                    "name": "Document Existence",
                    "name_ko": "문서 존재 확인",
                    "check_method": "existence_check",
                    "description": "필수 문서 존재 여부 확인",
                    "passCriteria": "모든 필수 문서 존재",
                    "is_enabled": True,
                }
            ]
        
        # Extract process and risk info from text
        process_name = "매출채권 회수"
        department = "재무팀"
        if "구매" in rcm_text or "지급" in rcm_text:
            process_name = "구매 및 지급"
            department = "구매팀"
        elif "재고" in rcm_text:
            process_name = "재고 관리"
            department = "물류팀"
        
        return {
            "matchedPattern": {
                "id": pattern_id,
                "name": pattern_name,
                "name_ko": pattern_name_ko,
                "confidence": 0.85,
                "reasoning": "RCM 내용이 해당 패턴의 검증 로직과 일치합니다."
            },
            "extractedParameters": {
                "sourceDocs": ["매출원장", "출하내역"],
                "matchFields": ["금액", "수량"],
                "tolerance": 10000
            },
            "process": {
                "name": process_name,
                "department": department
            },
            "risk": {
                "description": rcm_text[:100] + ("..." if len(rcm_text) > 100 else ""),
                "category": "Financial",
                "likelihood": "Medium",
                "impact": "High"
            },
            "control": {
                "description": rcm_text[:150] + ("..." if len(rcm_text) > 150 else ""),
                "nature": "Detective",
                "frequency": "Monthly",
                "automationLevel": "Manual"
            },
            "checkpoints": checkpoints,
            "requiredEvidence": [
                {"name": "대사보고서", "description": "월간 대사 검토 보고서", "is_required": True},
                {"name": "매출원장", "description": "해당 기간 매출원장", "is_required": True},
                {"name": "승인문서", "description": "검토자 승인 문서", "is_required": False}
            ],
            "overallConfidence": 0.85
        }
    
    def _get_mock_chat_response(self, message: str) -> str:
        """Return a mock response for testing without API key"""
        if "현황" in message or "status" in message.lower():
            return """현재 내부통제 현황을 분석했습니다.

**그래프 요약:**
- 프로세스: 2개 (매출채권 회수, 구매 및 지급)
- 위험: 2개 (미수금 장기화, 승인 없는 구매)
- 통제: 2개 (30일 초과 미수금 검토, 구매 주문서 승인)

**주요 관계:**
- [process-1] 매출채권 회수 → [risk-1] 미수금 장기화 위험
- [risk-1] → [control-1] 30일 초과 미수금 검토로 완화

추가 분석이 필요하시면 말씀해주세요."""
        
        if "위험" in message or "risk" in message.lower():
            return """현재 식별된 위험 항목입니다:

1. **[risk-1] 미수금 장기화 위험**
   - 발생 가능성: Medium
   - 영향도: High
   - 완화 통제: [control-1] 30일 초과 미수금 검토

2. **[risk-2] 승인 없는 구매 위험**
   - 발생 가능성: Low
   - 영향도: High
   - 완화 통제: [control-2] 구매 주문서 승인

온톨로지 그래프에서 관계를 확인하시겠습니까?"""
        
        return f"""질문을 분석했습니다.

현재 온톨로지 그래프에는 다음이 포함되어 있습니다:
- 프로세스, 위험, 통제 노드
- 패턴 및 체크포인트 정의

구체적인 노드나 관계에 대해 질문해주시면 더 자세한 정보를 제공해드리겠습니다.

예시 질문:
- "매출채권 프로세스의 위험은?"
- "control-1의 체크포인트는?"
- "현재 통제 현황 요약해줘" """
