"""
API routes for graph data management
Graph visualization always uses Neo4j - no demo data or fallback
"""
from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from models.graph import GraphNode, GraphEdge, Graph, GraphStats
from services.neo4j_service import neo4j_service

router = APIRouter(prefix="/graph", tags=["Graph"])


def get_graph_service():
    """Get Neo4j graph service (always uses Neo4j)"""
    return neo4j_service


@router.get("", response_model=Graph)
async def get_graph():
    """Get the full graph"""
    service = get_graph_service()
    return service.get_graph()


@router.get("/stats", response_model=GraphStats)
async def get_stats():
    """Get graph statistics"""
    service = get_graph_service()
    return service.get_stats()


# Node endpoints
@router.get("/nodes", response_model=List[GraphNode])
async def get_nodes(node_type: Optional[str] = Query(None, alias="type")):
    """Get all nodes, optionally filtered by type"""
    service = get_graph_service()
    return service.get_nodes(node_type)


@router.get("/nodes/{node_id}", response_model=GraphNode)
async def get_node(node_id: str):
    """Get a specific node by ID"""
    service = get_graph_service()
    node = service.get_node(node_id)
    if not node:
        raise HTTPException(status_code=404, detail="Node not found")
    return node


@router.post("/nodes", response_model=GraphNode)
async def create_node(node: GraphNode):
    """Create a new node"""
    service = get_graph_service()
    
    # Check if node already exists
    if service.get_node(node.id):
        raise HTTPException(status_code=400, detail="Node with this ID already exists")
    
    return service.add_node(node)


@router.put("/nodes/{node_id}", response_model=GraphNode)
async def update_node(node_id: str, updates: dict):
    """Update a node's properties"""
    service = get_graph_service()
    updated = service.update_node(node_id, updates)
    if not updated:
        raise HTTPException(status_code=404, detail="Node not found")
    return updated


@router.delete("/nodes/{node_id}")
async def delete_node(node_id: str):
    """Delete a node and its connected edges"""
    service = get_graph_service()
    if not service.delete_node(node_id):
        raise HTTPException(status_code=404, detail="Node not found")
    return {"message": "Node deleted"}


# Edge endpoints
@router.get("/edges", response_model=List[GraphEdge])
async def get_edges(edge_type: Optional[str] = Query(None, alias="type")):
    """Get all edges, optionally filtered by type"""
    service = get_graph_service()
    return service.get_edges(edge_type)


@router.post("/edges", response_model=GraphEdge)
async def create_edge(edge: GraphEdge):
    """Create a new edge"""
    service = get_graph_service()
    
    # Validate source and target exist
    if not service.get_node(edge.source):
        raise HTTPException(status_code=400, detail="Source node not found")
    if not service.get_node(edge.target):
        raise HTTPException(status_code=400, detail="Target node not found")
    
    return service.add_edge(edge)


@router.delete("/edges/{edge_id}")
async def delete_edge(edge_id: str):
    """Delete an edge"""
    service = get_graph_service()
    if not service.delete_edge(edge_id):
        raise HTTPException(status_code=404, detail="Edge not found")
    return {"message": "Edge deleted"}


# Graph traversal endpoints
@router.get("/nodes/{node_id}/connected", response_model=List[GraphNode])
async def get_connected_nodes(
    node_id: str,
    direction: str = Query("both", enum=["incoming", "outgoing", "both"])
):
    """Get nodes connected to a given node"""
    service = get_graph_service()
    
    if not service.get_node(node_id):
        raise HTTPException(status_code=404, detail="Node not found")
    
    return service.get_connected_nodes(node_id, direction)


@router.get("/subgraph/{center_id}", response_model=Graph)
async def get_subgraph(center_id: str, depth: int = Query(2, ge=1, le=5)):
    """Get a subgraph centered on a node"""
    service = get_graph_service()
    
    if not service.get_node(center_id):
        raise HTTPException(status_code=404, detail="Node not found")
    
    return service.get_subgraph(center_id, depth)


@router.get("/path")
async def get_path(start: str, end: str):
    """Find a path between two nodes"""
    service = get_graph_service()
    
    path = service.get_path(start, end)
    if path is None:
        raise HTTPException(status_code=404, detail="No path found")
    
    return {"path": path, "length": len(path) - 1}
