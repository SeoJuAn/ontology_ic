"""
Pydantic models for graph data structures
"""
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime


class GraphNode(BaseModel):
    """A node in the ontology graph"""
    id: str
    type: str
    label: str
    properties: Dict[str, Any] = Field(default_factory=dict)
    created_at: str = Field(default_factory=lambda: datetime.now().isoformat(), alias="createdAt")
    updated_at: Optional[str] = Field(default=None, alias="updatedAt")
    
    # Visualization properties (optional)
    x: Optional[float] = None
    y: Optional[float] = None
    color: Optional[str] = None
    size: Optional[int] = None
    
    class Config:
        populate_by_name = True


class GraphEdge(BaseModel):
    """An edge (relationship) in the ontology graph"""
    id: str
    source: str = Field(alias="sourceId")
    target: str = Field(alias="targetId")
    type: str
    properties: Optional[Dict[str, Any]] = None
    label: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now().isoformat(), alias="createdAt")
    
    class Config:
        populate_by_name = True


class Graph(BaseModel):
    """Complete graph structure with nodes and edges"""
    nodes: List[GraphNode]
    edges: List[GraphEdge]


class GraphStats(BaseModel):
    """Statistics about the graph"""
    total_nodes: int = Field(alias="totalNodes")
    total_edges: int = Field(alias="totalEdges")
    nodes_by_type: Dict[str, int] = Field(alias="nodesByType")
    edges_by_type: Dict[str, int] = Field(alias="edgesByType")
    
    class Config:
        populate_by_name = True
