"""
Pydantic models for RCM structuring
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any


class RCMStructureRequest(BaseModel):
    """Request to structure an RCM from natural language"""
    text: str
    process_id: Optional[str] = Field(default=None, alias="processId")
    
    class Config:
        populate_by_name = True


class MatchedPattern(BaseModel):
    """Information about the matched pattern"""
    id: str
    name: str
    confidence: float
    reasoning: str


class ExtractedProcess(BaseModel):
    """Extracted process information"""
    name: str
    department: str


class ExtractedRisk(BaseModel):
    """Extracted risk information"""
    description: str
    category: str
    likelihood: str
    impact: str


class ExtractedControl(BaseModel):
    """Extracted control information"""
    description: str
    nature: str
    frequency: str
    automation_level: str = Field(alias="automationLevel")
    
    class Config:
        populate_by_name = True


class ExtractedCheckPoint(BaseModel):
    """Extracted checkpoint"""
    method: str
    description: str
    pass_criteria: str = Field(alias="passCriteria")
    
    class Config:
        populate_by_name = True


class ExtractedEvidence(BaseModel):
    """Extracted evidence requirement"""
    type: str
    description: str


class RCMStructureResponse(BaseModel):
    """Response from RCM structuring"""
    matched_pattern: MatchedPattern = Field(alias="matchedPattern")
    extracted_parameters: Dict[str, Any] = Field(alias="extractedParameters")
    process: ExtractedProcess
    risk: ExtractedRisk
    control: ExtractedControl
    checkpoints: List[ExtractedCheckPoint]
    required_evidence: List[ExtractedEvidence] = Field(alias="requiredEvidence")
    overall_confidence: float = Field(alias="overallConfidence")
    preview_graph: Optional[Dict[str, Any]] = Field(default=None, alias="previewGraph")
    
    class Config:
        populate_by_name = True


class RCMSaveRequest(BaseModel):
    """Request to save a structured RCM to the graph"""
    structure: RCMStructureResponse
