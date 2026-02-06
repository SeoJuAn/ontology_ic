"""
Pydantic models for ontology schema definition
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Any
from enum import Enum


class PropertyType(str, Enum):
    STRING = "string"
    NUMBER = "number"
    BOOLEAN = "boolean"
    DATE = "date"
    ENUM = "enum"
    ARRAY = "array"
    OBJECT = "object"


class CheckPointOutputType(str, Enum):
    PASS_FAIL = "pass_fail"
    SCORE = "score"
    VALUE = "value"


class PropertyDefinition(BaseModel):
    """Definition of a property on a node type"""
    name: str
    type: PropertyType
    required: bool = False
    enum_values: Optional[List[str]] = Field(default=None, alias="enumValues")
    description: Optional[str] = None
    default_value: Optional[Any] = Field(default=None, alias="defaultValue")
    
    class Config:
        populate_by_name = True


class NodeTypeDefinition(BaseModel):
    """Definition of a node type in the ontology"""
    id: str
    name: str
    description: str
    color: str
    icon: str
    properties: List[PropertyDefinition]


class RelationTypeDefinition(BaseModel):
    """Definition of a relationship type between nodes"""
    id: str
    name: str
    source_type: str = Field(alias="sourceType")
    target_type: str = Field(alias="targetType")
    description: Optional[str] = None
    
    class Config:
        populate_by_name = True


class PatternParameter(BaseModel):
    """Parameter definition for a control pattern"""
    name: str
    type: str  # string, number, boolean, string[], number[]
    required: bool
    description: str
    default_value: Optional[Any] = Field(default=None, alias="defaultValue")
    
    class Config:
        populate_by_name = True


class PatternDefinition(BaseModel):
    """Definition of a control pattern template"""
    id: str
    name: str
    description: str
    parameters: List[PatternParameter]
    default_checkpoints: List[str] = Field(alias="defaultCheckpoints")
    required_evidence_types: List[str] = Field(alias="requiredEvidenceTypes")
    
    class Config:
        populate_by_name = True


class CheckPointMethod(BaseModel):
    """Definition of a checkpoint verification method"""
    id: str
    name: str
    description: str
    required_inputs: List[str] = Field(alias="requiredInputs")
    output_type: CheckPointOutputType = Field(alias="outputType")
    
    class Config:
        populate_by_name = True


class OntologySchema(BaseModel):
    """Complete ontology schema definition"""
    version: str
    node_types: List[NodeTypeDefinition] = Field(alias="nodeTypes")
    relation_types: List[RelationTypeDefinition] = Field(alias="relationTypes")
    patterns: List[PatternDefinition]
    checkpoint_methods: List[CheckPointMethod] = Field(alias="checkpointMethods")
    updated_at: Optional[str] = Field(default=None, alias="updatedAt")
    
    class Config:
        populate_by_name = True
