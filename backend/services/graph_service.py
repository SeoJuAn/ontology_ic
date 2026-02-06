"""
Service for managing the in-memory ontology graph
"""
import json
import os
from typing import Optional, Dict, List
from datetime import datetime
from models.graph import GraphNode, GraphEdge, Graph, GraphStats
from config import settings


class GraphService:
    """In-memory graph service for ontology data"""
    
    _instance: Optional['GraphService'] = None
    _nodes: Dict[str, GraphNode] = {}
    _edges: Dict[str, GraphEdge] = {}
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._nodes = {}
            cls._instance._edges = {}
            cls._instance._load_graph()
        return cls._instance
    
    def _load_graph(self):
        """Load graph from file if exists (no demo data)"""
        graph_path = os.path.join(settings.DATA_DIR, "graph.json")
        
        if os.path.exists(graph_path):
            with open(graph_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                for node_data in data.get("nodes", []):
                    node = GraphNode(**node_data)
                    self._nodes[node.id] = node
                for edge_data in data.get("edges", []):
                    edge = GraphEdge(**edge_data)
                    self._edges[edge.id] = edge
        # No demo data - graph starts empty
    
    def _save_graph(self):
        """Save graph to file"""
        graph_path = os.path.join(settings.DATA_DIR, "graph.json")
        os.makedirs(os.path.dirname(graph_path), exist_ok=True)
        
        data = {
            "nodes": [node.model_dump(by_alias=True) for node in self._nodes.values()],
            "edges": [edge.model_dump(by_alias=True) for edge in self._edges.values()],
        }
        
        with open(graph_path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
    
    def get_graph(self) -> Graph:
        """Get the full graph"""
        return Graph(
            nodes=list(self._nodes.values()),
            edges=list(self._edges.values()),
        )
    
    def get_stats(self) -> GraphStats:
        """Get graph statistics"""
        nodes_by_type: Dict[str, int] = {}
        for node in self._nodes.values():
            nodes_by_type[node.type] = nodes_by_type.get(node.type, 0) + 1
        
        edges_by_type: Dict[str, int] = {}
        for edge in self._edges.values():
            edges_by_type[edge.type] = edges_by_type.get(edge.type, 0) + 1
        
        return GraphStats(
            total_nodes=len(self._nodes),
            total_edges=len(self._edges),
            nodes_by_type=nodes_by_type,
            edges_by_type=edges_by_type,
        )
    
    # Node operations
    def get_node(self, node_id: str) -> Optional[GraphNode]:
        """Get a node by ID"""
        return self._nodes.get(node_id)
    
    def get_nodes(self, node_type: Optional[str] = None) -> List[GraphNode]:
        """Get all nodes, optionally filtered by type"""
        if node_type:
            return [n for n in self._nodes.values() if n.type == node_type]
        return list(self._nodes.values())
    
    def add_node(self, node: GraphNode) -> GraphNode:
        """Add a new node"""
        node.created_at = datetime.now().isoformat()
        self._nodes[node.id] = node
        self._save_graph()
        return node
    
    def update_node(self, node_id: str, updates: dict) -> Optional[GraphNode]:
        """Update a node's properties"""
        if node_id not in self._nodes:
            return None
        
        node = self._nodes[node_id]
        node.properties.update(updates.get("properties", {}))
        if "label" in updates:
            node.label = updates["label"]
        node.updated_at = datetime.now().isoformat()
        
        self._save_graph()
        return node
    
    def delete_node(self, node_id: str) -> bool:
        """Delete a node and its connected edges"""
        if node_id not in self._nodes:
            return False
        
        del self._nodes[node_id]
        
        # Remove connected edges
        edges_to_remove = [
            eid for eid, e in self._edges.items()
            if e.source == node_id or e.target == node_id
        ]
        for eid in edges_to_remove:
            del self._edges[eid]
        
        self._save_graph()
        return True
    
    # Edge operations
    def get_edge(self, edge_id: str) -> Optional[GraphEdge]:
        """Get an edge by ID"""
        return self._edges.get(edge_id)
    
    def get_edges(self, edge_type: Optional[str] = None) -> List[GraphEdge]:
        """Get all edges, optionally filtered by type"""
        if edge_type:
            return [e for e in self._edges.values() if e.type == edge_type]
        return list(self._edges.values())
    
    def add_edge(self, edge: GraphEdge) -> GraphEdge:
        """Add a new edge"""
        edge.created_at = datetime.now().isoformat()
        self._edges[edge.id] = edge
        self._save_graph()
        return edge
    
    def delete_edge(self, edge_id: str) -> bool:
        """Delete an edge"""
        if edge_id not in self._edges:
            return False
        del self._edges[edge_id]
        self._save_graph()
        return True
    
    # Graph traversal
    def get_connected_nodes(self, node_id: str, direction: str = "both") -> List[GraphNode]:
        """Get nodes connected to a given node"""
        connected_ids = set()
        
        for edge in self._edges.values():
            if direction in ["outgoing", "both"] and edge.source == node_id:
                connected_ids.add(edge.target)
            if direction in ["incoming", "both"] and edge.target == node_id:
                connected_ids.add(edge.source)
        
        return [self._nodes[nid] for nid in connected_ids if nid in self._nodes]
    
    def get_subgraph(self, center_node_id: str, depth: int = 2) -> Graph:
        """Get a subgraph centered on a node"""
        visited = set()
        to_visit = [(center_node_id, 0)]
        result_nodes = []
        result_edges = []
        
        while to_visit:
            current_id, current_depth = to_visit.pop(0)
            
            if current_id in visited or current_depth > depth:
                continue
            
            visited.add(current_id)
            
            if current_id in self._nodes:
                result_nodes.append(self._nodes[current_id])
            
            for edge in self._edges.values():
                if edge.source == current_id:
                    if edge not in result_edges:
                        result_edges.append(edge)
                    if edge.target not in visited:
                        to_visit.append((edge.target, current_depth + 1))
                elif edge.target == current_id:
                    if edge not in result_edges:
                        result_edges.append(edge)
                    if edge.source not in visited:
                        to_visit.append((edge.source, current_depth + 1))
        
        return Graph(nodes=result_nodes, edges=result_edges)
    
    def get_path(self, start_id: str, end_id: str) -> Optional[List[str]]:
        """Find a path between two nodes using BFS"""
        if start_id not in self._nodes or end_id not in self._nodes:
            return None
        
        visited = set()
        queue = [(start_id, [start_id])]
        
        while queue:
            current_id, path = queue.pop(0)
            
            if current_id == end_id:
                return path
            
            if current_id in visited:
                continue
            
            visited.add(current_id)
            
            for edge in self._edges.values():
                next_id = None
                if edge.source == current_id:
                    next_id = edge.target
                elif edge.target == current_id:
                    next_id = edge.source
                
                if next_id and next_id not in visited:
                    queue.append((next_id, path + [next_id]))
        
        return None
