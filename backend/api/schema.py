"""
API routes for ontology schema management
"""
from fastapi import APIRouter, HTTPException
from typing import List
from models.schema import OntologySchema, PatternDefinition, CheckPointMethod
from services.schema_service import SchemaService

router = APIRouter(prefix="/schema", tags=["Schema"])


@router.get("", response_model=OntologySchema)
async def get_schema():
    """Get the current ontology schema"""
    service = SchemaService()
    return service.get_schema()


@router.put("", response_model=OntologySchema)
async def update_schema(schema: OntologySchema):
    """Update the entire ontology schema"""
    service = SchemaService()
    return service.update_schema(schema)


# Pattern endpoints
@router.get("/patterns", response_model=List[PatternDefinition])
async def get_patterns():
    """Get all control patterns"""
    service = SchemaService()
    return service.get_patterns()


@router.get("/patterns/{pattern_id}", response_model=PatternDefinition)
async def get_pattern(pattern_id: str):
    """Get a specific pattern by ID"""
    service = SchemaService()
    pattern = service.get_pattern(pattern_id)
    if not pattern:
        raise HTTPException(status_code=404, detail="Pattern not found")
    return pattern


@router.post("/patterns", response_model=PatternDefinition)
async def create_pattern(pattern: PatternDefinition):
    """Create a new pattern"""
    service = SchemaService()
    
    # Check if pattern already exists
    if service.get_pattern(pattern.id):
        raise HTTPException(status_code=400, detail="Pattern with this ID already exists")
    
    return service.add_pattern(pattern)


@router.put("/patterns/{pattern_id}", response_model=PatternDefinition)
async def update_pattern(pattern_id: str, pattern: PatternDefinition):
    """Update an existing pattern"""
    service = SchemaService()
    updated = service.update_pattern(pattern_id, pattern)
    if not updated:
        raise HTTPException(status_code=404, detail="Pattern not found")
    return updated


@router.delete("/patterns/{pattern_id}")
async def delete_pattern(pattern_id: str):
    """Delete a pattern"""
    service = SchemaService()
    if not service.delete_pattern(pattern_id):
        raise HTTPException(status_code=404, detail="Pattern not found")
    return {"message": "Pattern deleted"}


# CheckPoint Method endpoints
@router.get("/checkpoint-methods", response_model=List[CheckPointMethod])
async def get_checkpoint_methods():
    """Get all checkpoint methods"""
    service = SchemaService()
    return service.get_checkpoint_methods()
