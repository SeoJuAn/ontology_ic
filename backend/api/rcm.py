"""
API routes for RCM structuring and management
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from typing import Dict, Any, List, Optional
from pydantic import BaseModel
import uuid
from datetime import datetime

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.rcm import RCMStructureRequest
from models.graph import GraphNode, GraphEdge
from services.llm_service import LLMService
from services.schema_service import SchemaService
from api.graph import get_graph_service
from database import get_db
from models.db_models import Pattern, PatternCheckpoint, RCM, RCMCheckpoint, RCMEvidence
from config import settings

router = APIRouter(prefix="/rcm", tags=["RCM"])


# ============ Pydantic Schemas ============

class CheckpointInput(BaseModel):
    id: Optional[str] = None
    pattern_checkpoint_id: Optional[str] = None
    name: str
    name_ko: Optional[str] = None
    description: Optional[str] = None
    check_method: str
    target_field: Optional[str] = None
    pass_criteria: Optional[str] = None
    is_enabled: bool = True
    parameters: Optional[dict] = None


class EvidenceInput(BaseModel):
    evidence_type_id: Optional[str] = None
    name: str
    description: Optional[str] = None
    is_required: bool = True


class RCMCreateRequest(BaseModel):
    """Request to create/save an RCM"""
    # Basic info
    id: Optional[str] = None  # Auto-generated if not provided
    name: str
    description: Optional[str] = None
    objective: Optional[str] = None
    
    # Control attributes
    control_type: Optional[str] = None  # preventive, detective
    frequency: Optional[str] = None  # daily, weekly, monthly, etc.
    automation_level: Optional[str] = None  # manual, it_dependent, automated
    
    # Pattern reference
    pattern_id: Optional[str] = None
    pattern_parameters: Optional[dict] = None
    
    # Process & Risk
    process_name: Optional[str] = None
    risk_description: Optional[str] = None
    risk_category: Optional[str] = None
    risk_level: Optional[str] = None  # high, medium, low
    
    # Assignment
    department: Optional[str] = None
    owner: Optional[str] = None
    
    # CheckPoints and Evidence
    checkpoints: List[CheckpointInput] = []
    required_evidences: List[EvidenceInput] = []
    
    # Original input for reference
    original_input: Optional[str] = None
    llm_analysis: Optional[dict] = None


class RCMResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    objective: Optional[str]
    control_type: Optional[str]
    frequency: Optional[str]
    automation_level: Optional[str]
    pattern_id: Optional[str]
    pattern_name: Optional[str] = None
    process_name: Optional[str]
    risk_description: Optional[str]
    risk_category: Optional[str]
    risk_level: Optional[str]
    department: Optional[str]
    owner: Optional[str]
    status: str
    checkpoints: List[dict] = []
    required_evidences: List[dict] = []
    created_at: Optional[datetime]
    
    class Config:
        from_attributes = True


# ============ Endpoints ============

@router.post("/structure")
async def structure_rcm(request: RCMStructureRequest, db: Session = Depends(get_db)) -> Dict[str, Any]:
    """
    Structure an RCM from natural language using LLM
    
    This endpoint:
    1. Takes natural language RCM description
    2. Uses LLM to extract structured information
    3. Matches to existing patterns from DB
    4. Returns structured data with preview graph
    """
    llm_service = LLMService()
    
    # Get patterns from database for matching
    patterns = db.query(Pattern).all()
    patterns_data = []
    for p in patterns:
        checkpoints = [
            {
                "id": cp.id,
                "name": cp.name,
                "name_ko": cp.name_ko,
                "description": cp.description,
                "check_method": cp.check_method,
                "pass_criteria": cp.pass_criteria,
                "is_default_enabled": cp.is_default_enabled,
                "is_optional": cp.is_optional,
            }
            for cp in sorted(p.checkpoints, key=lambda x: x.display_order)
        ]
        patterns_data.append({
            "id": p.id,
            "name": p.name,
            "name_ko": p.name_ko,
            "description": p.description,
            "description_ko": p.description_ko,
            "parameters_schema": p.parameters_schema,
            "checkpoints": checkpoints,
        })
    
    # Structure using LLM with pattern library
    result = await llm_service.structure_rcm_with_patterns(request.text, patterns_data)
    
    # Build preview graph
    preview_graph = _build_preview_graph(result)
    result["previewGraph"] = preview_graph
    
    return result


@router.post("/save", response_model=dict)
async def save_rcm(request: RCMCreateRequest, db: Session = Depends(get_db)):
    """
    Save a structured RCM to both PostgreSQL and Neo4j
    
    This creates:
    1. RCM record in PostgreSQL (with checkpoints and evidences)
    2. Graph nodes and edges in Neo4j for visualization
    """
    # Generate ID if not provided
    rcm_id = request.id or f"RCM-{str(uuid.uuid4())[:8].upper()}"
    
    # Check if ID already exists
    existing = db.query(RCM).filter(RCM.id == rcm_id).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"RCM with ID {rcm_id} already exists")
    
    # Create RCM in PostgreSQL
    rcm = RCM(
        id=rcm_id,
        name=request.name,
        description=request.description,
        objective=request.objective,
        control_type=request.control_type,
        frequency=request.frequency,
        automation_level=request.automation_level,
        pattern_id=request.pattern_id,
        pattern_parameters=request.pattern_parameters or {},
        process_name=request.process_name,
        risk_description=request.risk_description,
        risk_category=request.risk_category,
        risk_level=request.risk_level,
        department=request.department,
        owner=request.owner,
        status="active",
        original_input=request.original_input,
        llm_analysis=request.llm_analysis,
    )
    db.add(rcm)
    
    # Create checkpoints
    for i, cp_input in enumerate(request.checkpoints):
        if cp_input.is_enabled:
            checkpoint = RCMCheckpoint(
                rcm_id=rcm_id,
                pattern_checkpoint_id=cp_input.pattern_checkpoint_id,
                name=cp_input.name,
                name_ko=cp_input.name_ko,
                description=cp_input.description,
                check_method=cp_input.check_method,
                target_field=cp_input.target_field,
                pass_criteria=cp_input.pass_criteria,
                is_enabled=True,
                display_order=i,
                parameters=cp_input.parameters or {},
            )
            db.add(checkpoint)
    
    # Create required evidences
    for ev_input in request.required_evidences:
        evidence = RCMEvidence(
            rcm_id=rcm_id,
            evidence_type_id=ev_input.evidence_type_id,
            name=ev_input.name,
            description=ev_input.description,
            is_required=ev_input.is_required,
        )
        db.add(evidence)
    
    db.commit()
    db.refresh(rcm)
    
    # Create graph nodes in Neo4j
    graph_result = await _create_graph_nodes(rcm, request, db)
    
    return {
        "success": True,
        "rcmId": rcm_id,
        "nodesCreated": graph_result.get("nodesCreated", 0),
        "edgesCreated": graph_result.get("edgesCreated", 0),
        "message": f"RCM {rcm_id} saved successfully"
    }


@router.get("", response_model=List[RCMResponse])
async def list_rcms(
    status: Optional[str] = None,
    pattern_id: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """List all RCMs with optional filtering"""
    query = db.query(RCM)
    
    if status:
        query = query.filter(RCM.status == status)
    if pattern_id:
        query = query.filter(RCM.pattern_id == pattern_id)
    
    rcms = query.order_by(RCM.created_at.desc()).all()
    
    result = []
    for rcm in rcms:
        # Get pattern name
        pattern_name = None
        if rcm.pattern_id:
            pattern = db.query(Pattern).filter(Pattern.id == rcm.pattern_id).first()
            if pattern:
                pattern_name = pattern.name
        
        # Get checkpoints
        checkpoints = [
            {
                "id": cp.id,
                "name": cp.name,
                "check_method": cp.check_method,
                "is_enabled": cp.is_enabled,
            }
            for cp in rcm.checkpoints
        ]
        
        # Get evidences
        evidences = [
            {
                "id": ev.id,
                "name": ev.name,
                "is_required": ev.is_required,
            }
            for ev in rcm.required_evidences
        ]
        
        result.append(RCMResponse(
            id=rcm.id,
            name=rcm.name,
            description=rcm.description,
            objective=rcm.objective,
            control_type=rcm.control_type,
            frequency=rcm.frequency,
            automation_level=rcm.automation_level,
            pattern_id=rcm.pattern_id,
            pattern_name=pattern_name,
            process_name=rcm.process_name,
            risk_description=rcm.risk_description,
            risk_category=rcm.risk_category,
            risk_level=rcm.risk_level,
            department=rcm.department,
            owner=rcm.owner,
            status=rcm.status,
            checkpoints=checkpoints,
            required_evidences=evidences,
            created_at=rcm.created_at,
        ))
    
    return result


@router.get("/{rcm_id}", response_model=RCMResponse)
async def get_rcm(rcm_id: str, db: Session = Depends(get_db)):
    """Get a specific RCM by ID"""
    rcm = db.query(RCM).filter(RCM.id == rcm_id).first()
    
    if not rcm:
        raise HTTPException(status_code=404, detail="RCM not found")
    
    # Get pattern name
    pattern_name = None
    if rcm.pattern_id:
        pattern = db.query(Pattern).filter(Pattern.id == rcm.pattern_id).first()
        if pattern:
            pattern_name = pattern.name
    
    # Get checkpoints with full details
    checkpoints = [
        {
            "id": cp.id,
            "name": cp.name,
            "name_ko": cp.name_ko,
            "description": cp.description,
            "check_method": cp.check_method,
            "target_field": cp.target_field,
            "pass_criteria": cp.pass_criteria,
            "is_enabled": cp.is_enabled,
            "parameters": cp.parameters,
        }
        for cp in sorted(rcm.checkpoints, key=lambda x: x.display_order)
    ]
    
    # Get evidences
    evidences = [
        {
            "id": ev.id,
            "name": ev.name,
            "description": ev.description,
            "is_required": ev.is_required,
        }
        for ev in rcm.required_evidences
    ]
    
    return RCMResponse(
        id=rcm.id,
        name=rcm.name,
        description=rcm.description,
        objective=rcm.objective,
        control_type=rcm.control_type,
        frequency=rcm.frequency,
        automation_level=rcm.automation_level,
        pattern_id=rcm.pattern_id,
        pattern_name=pattern_name,
        process_name=rcm.process_name,
        risk_description=rcm.risk_description,
        risk_category=rcm.risk_category,
        risk_level=rcm.risk_level,
        department=rcm.department,
        owner=rcm.owner,
        status=rcm.status,
        checkpoints=checkpoints,
        required_evidences=evidences,
        created_at=rcm.created_at,
    )


@router.delete("/{rcm_id}")
async def delete_rcm(rcm_id: str, db: Session = Depends(get_db)):
    """Delete an RCM and all related graph nodes"""
    rcm = db.query(RCM).filter(RCM.id == rcm_id).first()
    
    if not rcm:
        raise HTTPException(status_code=404, detail="RCM not found")
    
    # Get checkpoint and evidence counts before deletion
    checkpoint_count = len(rcm.checkpoints)
    evidence_count = len(rcm.required_evidences)
    pattern_id = rcm.pattern_id
    
    db.delete(rcm)
    db.commit()
    
    # Check if pattern is still used by other RCMs
    pattern_still_used = False
    if pattern_id:
        other_rcms_with_pattern = db.query(RCM).filter(RCM.pattern_id == pattern_id).count()
        pattern_still_used = other_rcms_with_pattern > 0
    
    # Remove all related nodes from Neo4j
    nodes_deleted = 0
    try:
        graph_service = get_graph_service()
        
        # Delete all nodes created for this RCM
        nodes_to_delete = [
            f"process-{rcm_id}",
            f"risk-{rcm_id}",
            f"rcm-{rcm_id}",
        ]
        
        # Add checkpoint nodes
        for i in range(checkpoint_count):
            nodes_to_delete.append(f"checkpoint-{rcm_id}-{i}")
        
        # Add evidence nodes
        for i in range(evidence_count):
            nodes_to_delete.append(f"evidence-{rcm_id}-{i}")
        
        # Add pattern node if no other RCM uses it
        if pattern_id and not pattern_still_used:
            nodes_to_delete.append(f"pattern-{pattern_id}")
        
        # Delete each node (edges are deleted automatically with DETACH DELETE)
        for node_id in nodes_to_delete:
            if graph_service.delete_node(node_id):
                nodes_deleted += 1
                
    except Exception as e:
        print(f"Error deleting graph nodes: {e}")
    
    return {
        "success": True, 
        "message": f"RCM {rcm_id} deleted",
        "nodesDeleted": nodes_deleted
    }


# ============ Helper Functions ============

async def _create_graph_nodes(rcm: RCM, request: RCMCreateRequest, db: Session) -> dict:
    """Create graph nodes in Neo4j for the RCM"""
    if not settings.USE_NEO4J:
        return {"nodesCreated": 0, "edgesCreated": 0}
    
    try:
        graph_service = get_graph_service()
        timestamp = datetime.now().isoformat()
        
        nodes_created = []
        edges_created = []
        
        # Create Process node
        process_id = f"process-{rcm.id}"
        process_node = GraphNode(
            id=process_id,
            type="Process",
            label=request.process_name or "Unknown Process",
            properties={
                "name": request.process_name,
                "department": request.department,
            },
            created_at=timestamp,
        )
        graph_service.add_node(process_node)
        nodes_created.append(process_id)
        
        # Create Risk node
        risk_id = f"risk-{rcm.id}"
        risk_label = (request.risk_description or "Risk")[:30]
        if len(request.risk_description or "") > 30:
            risk_label += "..."
        risk_node = GraphNode(
            id=risk_id,
            type="Risk",
            label=risk_label,
            properties={
                "description": request.risk_description,
                "category": request.risk_category,
                "level": request.risk_level,
            },
            created_at=timestamp,
        )
        graph_service.add_node(risk_node)
        nodes_created.append(risk_id)
        
        # Create RCM/Control node
        rcm_node_id = f"rcm-{rcm.id}"
        rcm_node = GraphNode(
            id=rcm_node_id,
            type="Control",
            label=rcm.id,
            properties={
                "rcmId": rcm.id,
                "name": rcm.name,
                "description": rcm.description,
                "controlType": rcm.control_type,
                "frequency": rcm.frequency,
                "automationLevel": rcm.automation_level,
                "patternId": rcm.pattern_id,
            },
            created_at=timestamp,
        )
        graph_service.add_node(rcm_node)
        nodes_created.append(rcm_node_id)
        
        # Create Pattern link if exists
        if rcm.pattern_id:
            pattern = db.query(Pattern).filter(Pattern.id == rcm.pattern_id).first()
            if pattern:
                pattern_node_id = f"pattern-{rcm.pattern_id}"
                # Check if pattern node exists, create if not
                if not graph_service.get_node(pattern_node_id):
                    pattern_node = GraphNode(
                        id=pattern_node_id,
                        type="Pattern",
                        label=pattern.name,
                        properties={
                            "patternId": pattern.id,
                            "name": pattern.name,
                            "name_ko": pattern.name_ko,
                        },
                        created_at=timestamp,
                    )
                    graph_service.add_node(pattern_node)
                    nodes_created.append(pattern_node_id)
                
                # Link RCM to Pattern
                edge_pattern = GraphEdge(
                    id=f"edge-{rcm.id}-pattern",
                    source=rcm_node_id,
                    target=pattern_node_id,
                    type="INSTANTIATES",
                    created_at=timestamp,
                )
                graph_service.add_edge(edge_pattern)
                edges_created.append(edge_pattern.id)
        
        # Create CheckPoint nodes
        for i, cp in enumerate(request.checkpoints):
            if cp.is_enabled:
                cp_id = f"checkpoint-{rcm.id}-{i}"
                cp_label = (cp.name or cp.description or "CheckPoint")[:25]
                cp_node = GraphNode(
                    id=cp_id,
                    type="CheckPoint",
                    label=cp_label,
                    properties={
                        "name": cp.name,
                        "method": cp.check_method,
                        "description": cp.description,
                        "passCriteria": cp.pass_criteria,
                        "status": "pending",
                    },
                    created_at=timestamp,
                )
                graph_service.add_node(cp_node)
                nodes_created.append(cp_id)
                
                # Link RCM to CheckPoint
                edge_cp = GraphEdge(
                    id=f"edge-{rcm.id}-cp-{i}",
                    source=rcm_node_id,
                    target=cp_id,
                    type="HAS_CHECKPOINT",
                    created_at=timestamp,
                )
                graph_service.add_edge(edge_cp)
                edges_created.append(edge_cp.id)
        
        # Create Evidence nodes
        for i, ev in enumerate(request.required_evidences):
            ev_id = f"evidence-{rcm.id}-{i}"
            ev_node = GraphNode(
                id=ev_id,
                type="EvidenceType",
                label=ev.name,
                properties={
                    "name": ev.name,
                    "description": ev.description,
                    "isRequired": ev.is_required,
                },
                created_at=timestamp,
            )
            graph_service.add_node(ev_node)
            nodes_created.append(ev_id)
            
            # Link RCM to Evidence
            edge_ev = GraphEdge(
                id=f"edge-{rcm.id}-ev-{i}",
                source=rcm_node_id,
                target=ev_id,
                type="REQUIRES_EVIDENCE",
                created_at=timestamp,
            )
            graph_service.add_edge(edge_ev)
            edges_created.append(edge_ev.id)
        
        # Create main edges
        # Process -> Risk
        edge_pr = GraphEdge(
            id=f"edge-{rcm.id}-pr",
            source=process_id,
            target=risk_id,
            type="HAS_RISK",
            created_at=timestamp,
        )
        graph_service.add_edge(edge_pr)
        edges_created.append(edge_pr.id)
        
        # Risk -> RCM
        edge_rr = GraphEdge(
            id=f"edge-{rcm.id}-rr",
            source=risk_id,
            target=rcm_node_id,
            type="MITIGATED_BY",
            created_at=timestamp,
        )
        graph_service.add_edge(edge_rr)
        edges_created.append(edge_rr.id)
        
        return {
            "nodesCreated": len(nodes_created),
            "edgesCreated": len(edges_created),
        }
        
    except Exception as e:
        print(f"Error creating graph nodes: {e}")
        return {"nodesCreated": 0, "edgesCreated": 0, "error": str(e)}


def _build_preview_graph(structure: Dict[str, Any]) -> Dict[str, Any]:
    """Build a preview graph from the structured RCM data"""
    nodes = []
    edges = []
    
    # Add Process
    nodes.append({
        "id": "preview-process",
        "type": "Process",
        "label": structure.get("process", {}).get("name", "Process"),
    })
    
    # Add Risk
    risk_desc = structure.get("risk", {}).get("description", "Risk")
    nodes.append({
        "id": "preview-risk",
        "type": "Risk",
        "label": risk_desc[:30] + ("..." if len(risk_desc) > 30 else ""),
    })
    
    # Add Control
    control_desc = structure.get("control", {}).get("description", "Control")
    nodes.append({
        "id": "preview-control",
        "type": "Control",
        "label": control_desc[:30] + ("..." if len(control_desc) > 30 else ""),
    })
    
    # Add Pattern if matched
    matched = structure.get("matchedPattern", {})
    if matched.get("id"):
        nodes.append({
            "id": "preview-pattern",
            "type": "Pattern",
            "label": matched.get("name", "Pattern"),
        })
        edges.append({
            "from": "preview-control",
            "to": "preview-pattern",
            "type": "INSTANTIATES",
        })
    
    # Add CheckPoints
    for i, cp in enumerate(structure.get("checkpoints", [])):
        cp_id = f"preview-checkpoint-{i}"
        cp_label = cp.get("name", cp.get("description", "CheckPoint"))[:25]
        nodes.append({
            "id": cp_id,
            "type": "CheckPoint",
            "label": cp_label + ("..." if len(cp_label) >= 25 else ""),
        })
        edges.append({
            "from": "preview-control",
            "to": cp_id,
            "type": "HAS_CHECKPOINT",
        })
    
    # Add Evidence Types
    for i, ev in enumerate(structure.get("requiredEvidence", [])):
        ev_id = f"preview-evidence-{i}"
        nodes.append({
            "id": ev_id,
            "type": "EvidenceType",
            "label": ev.get("name", ev.get("type", "Evidence")),
        })
        edges.append({
            "from": "preview-control",
            "to": ev_id,
            "type": "REQUIRES_EVIDENCE",
        })
    
    # Add main edges
    edges.extend([
        {"from": "preview-process", "to": "preview-risk", "type": "HAS_RISK"},
        {"from": "preview-risk", "to": "preview-control", "type": "MITIGATED_BY"},
    ])
    
    return {"nodes": nodes, "edges": edges}
