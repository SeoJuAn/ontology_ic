"""
Service for managing ontology schema
"""
import json
import os
from typing import Optional
from models.schema import OntologySchema, PatternDefinition, CheckPointMethod
from config import settings


class SchemaService:
    """Service for ontology schema management"""
    
    _instance: Optional['SchemaService'] = None
    _schema: Optional[OntologySchema] = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self):
        if self._schema is None:
            self._load_default_schema()
    
    def _load_default_schema(self):
        """Load the default schema from file"""
        schema_path = os.path.join(settings.DATA_DIR, "default_schema.json")
        
        if os.path.exists(schema_path):
            with open(schema_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                self._schema = OntologySchema(**data)
        else:
            # Create minimal default schema
            self._schema = self._create_minimal_schema()
            self._save_schema()
    
    def _create_minimal_schema(self) -> OntologySchema:
        """Create a minimal default schema"""
        from models.schema import (
            NodeTypeDefinition, 
            RelationTypeDefinition, 
            PropertyDefinition,
            PropertyType,
            PatternParameter,
            CheckPointOutputType,
        )
        
        return OntologySchema(
            version="1.0.0",
            node_types=[
                NodeTypeDefinition(
                    id="Process",
                    name="Process",
                    description="업무 프로세스",
                    color="#6366f1",
                    icon="workflow",
                    properties=[
                        PropertyDefinition(name="name", type=PropertyType.STRING, required=True),
                        PropertyDefinition(name="department", type=PropertyType.STRING, required=True),
                    ]
                ),
                NodeTypeDefinition(
                    id="Risk",
                    name="Risk",
                    description="위험",
                    color="#f43f5e",
                    icon="alert-triangle",
                    properties=[
                        PropertyDefinition(name="description", type=PropertyType.STRING, required=True),
                        PropertyDefinition(name="likelihood", type=PropertyType.STRING, required=True),
                        PropertyDefinition(name="impact", type=PropertyType.STRING, required=True),
                    ]
                ),
                NodeTypeDefinition(
                    id="Control",
                    name="Control",
                    description="통제활동",
                    color="#10b981",
                    icon="shield-check",
                    properties=[
                        PropertyDefinition(name="description", type=PropertyType.STRING, required=True),
                        PropertyDefinition(name="nature", type=PropertyType.STRING, required=True),
                        PropertyDefinition(name="frequency", type=PropertyType.STRING, required=True),
                    ]
                ),
            ],
            relation_types=[
                RelationTypeDefinition(id="HAS_RISK", name="HAS_RISK", source_type="Process", target_type="Risk"),
                RelationTypeDefinition(id="MITIGATED_BY", name="MITIGATED_BY", source_type="Risk", target_type="Control"),
            ],
            patterns=[
                PatternDefinition(
                    id="P-001",
                    name="N-Way Matching",
                    description="N개 문서 간 특정 필드 값을 대사하여 일치 여부를 검증",
                    parameters=[
                        PatternParameter(name="sourceDocs", type="string[]", required=True, description="대사 대상 문서"),
                        PatternParameter(name="matchFields", type="string[]", required=True, description="비교 필드"),
                    ],
                    default_checkpoints=["amount_matching", "existence_check"],
                    required_evidence_types=["대사보고서"],
                ),
            ],
            checkpoint_methods=[
                CheckPointMethod(
                    id="amount_matching",
                    name="금액대사",
                    description="지정된 문서 간 금액을 비교",
                    required_inputs=["sourceAmounts", "tolerance"],
                    output_type=CheckPointOutputType.PASS_FAIL,
                ),
                CheckPointMethod(
                    id="existence_check",
                    name="존재확인",
                    description="필수 필드나 문서가 존재하는지 확인",
                    required_inputs=["targetFields"],
                    output_type=CheckPointOutputType.PASS_FAIL,
                ),
            ],
        )
    
    def _save_schema(self):
        """Save schema to file"""
        schema_path = os.path.join(settings.DATA_DIR, "default_schema.json")
        os.makedirs(os.path.dirname(schema_path), exist_ok=True)
        
        with open(schema_path, "w", encoding="utf-8") as f:
            json.dump(self._schema.model_dump(by_alias=True), f, indent=2, ensure_ascii=False)
    
    def get_schema(self) -> OntologySchema:
        """Get the current schema"""
        return self._schema
    
    def update_schema(self, schema: OntologySchema) -> OntologySchema:
        """Update the entire schema"""
        from datetime import datetime
        schema.updated_at = datetime.now().isoformat()
        self._schema = schema
        self._save_schema()
        return self._schema
    
    def get_patterns(self) -> list[PatternDefinition]:
        """Get all patterns"""
        return self._schema.patterns
    
    def get_pattern(self, pattern_id: str) -> Optional[PatternDefinition]:
        """Get a specific pattern by ID"""
        for pattern in self._schema.patterns:
            if pattern.id == pattern_id:
                return pattern
        return None
    
    def add_pattern(self, pattern: PatternDefinition) -> PatternDefinition:
        """Add a new pattern"""
        self._schema.patterns.append(pattern)
        self._save_schema()
        return pattern
    
    def update_pattern(self, pattern_id: str, pattern: PatternDefinition) -> Optional[PatternDefinition]:
        """Update an existing pattern"""
        for i, p in enumerate(self._schema.patterns):
            if p.id == pattern_id:
                self._schema.patterns[i] = pattern
                self._save_schema()
                return pattern
        return None
    
    def delete_pattern(self, pattern_id: str) -> bool:
        """Delete a pattern"""
        for i, p in enumerate(self._schema.patterns):
            if p.id == pattern_id:
                del self._schema.patterns[i]
                self._save_schema()
                return True
        return False
    
    def get_checkpoint_methods(self) -> list[CheckPointMethod]:
        """Get all checkpoint methods"""
        return self._schema.checkpoint_methods
