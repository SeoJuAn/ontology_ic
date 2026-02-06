"""
API routes for Pattern Library
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database import get_db
from models.db_models import Pattern, PatternCheckpoint, EvidenceType

router = APIRouter(prefix="/patterns", tags=["Patterns"])


# ============ Pydantic Schemas ============

class CheckpointResponse(BaseModel):
    id: str
    pattern_id: str
    name: str
    name_ko: Optional[str]
    description: Optional[str]
    description_ko: Optional[str]
    check_method: str
    target_field: Optional[str]
    pass_criteria: Optional[str]
    pass_criteria_ko: Optional[str]
    is_optional: bool
    is_default_enabled: bool
    display_order: int

    class Config:
        from_attributes = True


class PatternResponse(BaseModel):
    id: str
    name: str
    name_ko: Optional[str]
    description: Optional[str]
    description_ko: Optional[str]
    parameters_schema: Optional[dict]
    checkpoints: List[CheckpointResponse]

    class Config:
        from_attributes = True


class PatternListResponse(BaseModel):
    id: str
    name: str
    name_ko: Optional[str]
    description: Optional[str]
    description_ko: Optional[str]
    checkpoint_count: int

    class Config:
        from_attributes = True


class EvidenceTypeResponse(BaseModel):
    id: str
    name: str
    name_ko: Optional[str]
    description: Optional[str]
    expected_format: Optional[str]

    class Config:
        from_attributes = True


# ============ Endpoints ============

@router.get("", response_model=List[PatternListResponse])
async def get_patterns(db: Session = Depends(get_db)):
    """Get all patterns (list view)"""
    patterns = db.query(Pattern).all()
    
    result = []
    for p in patterns:
        result.append(PatternListResponse(
            id=p.id,
            name=p.name,
            name_ko=p.name_ko,
            description=p.description,
            description_ko=p.description_ko,
            checkpoint_count=len(p.checkpoints)
        ))
    
    return result


@router.get("/{pattern_id}", response_model=PatternResponse)
async def get_pattern(pattern_id: str, db: Session = Depends(get_db)):
    """Get a specific pattern with its checkpoints"""
    pattern = db.query(Pattern).filter(Pattern.id == pattern_id).first()
    
    if not pattern:
        raise HTTPException(status_code=404, detail="Pattern not found")
    
    # Sort checkpoints by display_order
    checkpoints = sorted(pattern.checkpoints, key=lambda x: x.display_order)
    
    return PatternResponse(
        id=pattern.id,
        name=pattern.name,
        name_ko=pattern.name_ko,
        description=pattern.description,
        description_ko=pattern.description_ko,
        parameters_schema=pattern.parameters_schema,
        checkpoints=[CheckpointResponse.model_validate(cp) for cp in checkpoints]
    )


@router.get("/{pattern_id}/checkpoints", response_model=List[CheckpointResponse])
async def get_pattern_checkpoints(pattern_id: str, db: Session = Depends(get_db)):
    """Get checkpoints for a specific pattern"""
    pattern = db.query(Pattern).filter(Pattern.id == pattern_id).first()
    
    if not pattern:
        raise HTTPException(status_code=404, detail="Pattern not found")
    
    checkpoints = db.query(PatternCheckpoint)\
        .filter(PatternCheckpoint.pattern_id == pattern_id)\
        .order_by(PatternCheckpoint.display_order)\
        .all()
    
    return [CheckpointResponse.model_validate(cp) for cp in checkpoints]


@router.get("/evidence-types/", response_model=List[EvidenceTypeResponse])
async def get_evidence_types(db: Session = Depends(get_db)):
    """Get all evidence types"""
    evidence_types = db.query(EvidenceType).all()
    return [EvidenceTypeResponse.model_validate(et) for et in evidence_types]
