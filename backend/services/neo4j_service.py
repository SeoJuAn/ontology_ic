"""
Neo4j Graph Database Service
"""
from typing import Optional, Dict, List, Any
from neo4j import GraphDatabase, Driver
from contextlib import contextmanager
import logging
import json

from config import settings
from models.graph import GraphNode, GraphEdge, Graph, GraphStats

logger = logging.getLogger(__name__)


class Neo4jService:
    """Service for interacting with Neo4j graph database"""
    
    _instance: Optional['Neo4jService'] = None
    _driver: Optional[Driver] = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._driver = None
        return cls._instance
    
    def connect(self):
        """Establish connection to Neo4j"""
        if self._driver is None:
            try:
                self._driver = GraphDatabase.driver(
                    settings.NEO4J_URI,
                    auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD)
                )
                # Verify connection
                self._driver.verify_connectivity()
                logger.info(f"Connected to Neo4j at {settings.NEO4J_URI}")
                
                # Initialize schema constraints
                self._init_schema()
            except Exception as e:
                logger.error(f"Failed to connect to Neo4j: {e}")
                raise
    
    def close(self):
        """Close the Neo4j connection"""
        if self._driver:
            self._driver.close()
            self._driver = None
            logger.info("Neo4j connection closed")
    
    def _init_schema(self):
        """Initialize Neo4j schema with constraints and indexes"""
        with self._driver.session() as session:
            # Create constraint for unique node IDs
            constraints = [
                "CREATE CONSTRAINT node_id IF NOT EXISTS FOR (n:Node) REQUIRE n.id IS UNIQUE",
            ]
            for constraint in constraints:
                try:
                    session.run(constraint)
                except Exception as e:
                    logger.debug(f"Constraint may already exist: {e}")
    
    @contextmanager
    def session(self):
        """Context manager for Neo4j sessions"""
        if self._driver is None:
            self.connect()
        session = self._driver.session()
        try:
            yield session
        finally:
            session.close()
    
    # ============ Node Operations ============
    
    def get_node(self, node_id: str) -> Optional[GraphNode]:
        """Get a node by ID"""
        query = """
        MATCH (n:Node {id: $id})
        RETURN n
        """
        with self.session() as session:
            result = session.run(query, id=node_id)
            record = result.single()
            if record:
                return self._record_to_node(record["n"])
        return None
    
    def get_nodes(self, node_type: Optional[str] = None) -> List[GraphNode]:
        """Get all nodes, optionally filtered by type"""
        if node_type:
            query = "MATCH (n:Node {type: $type}) RETURN n"
            params = {"type": node_type}
        else:
            query = "MATCH (n:Node) RETURN n"
            params = {}
        
        with self.session() as session:
            result = session.run(query, **params)
            return [self._record_to_node(record["n"]) for record in result]
    
    def add_node(self, node: GraphNode) -> GraphNode:
        """Add a new node to the graph"""
        # Neo4j cannot store Map as property, so we serialize properties to JSON string
        query = """
        CREATE (n:Node {
            id: $id,
            type: $type,
            label: $label,
            properties_json: $properties_json,
            createdAt: datetime()
        })
        RETURN n
        """
        properties_json = json.dumps(dict(node.properties) if node.properties else {}, ensure_ascii=False)
        with self.session() as session:
            result = session.run(
                query,
                id=node.id,
                type=node.type,
                label=node.label,
                properties_json=properties_json
            )
            record = result.single()
            return self._record_to_node(record["n"])
    
    def update_node(self, node_id: str, updates: dict) -> Optional[GraphNode]:
        """Update a node's properties"""
        # Get existing node to merge properties
        existing = self.get_node(node_id)
        if not existing:
            return None
        
        # Merge properties
        merged_props = dict(existing.properties) if existing.properties else {}
        merged_props.update(updates.get("properties", {}))
        properties_json = json.dumps(merged_props, ensure_ascii=False)
        
        query = """
        MATCH (n:Node {id: $id})
        SET n.properties_json = $properties_json,
            n.updatedAt = datetime(),
            n.label = COALESCE($label, n.label)
        RETURN n
        """
        with self.session() as session:
            result = session.run(
                query,
                id=node_id,
                properties_json=properties_json,
                label=updates.get("label")
            )
            record = result.single()
            if record:
                return self._record_to_node(record["n"])
        return None
    
    def delete_node(self, node_id: str) -> bool:
        """Delete a node and its relationships"""
        query = """
        MATCH (n:Node {id: $id})
        DETACH DELETE n
        RETURN count(n) as deleted
        """
        with self.session() as session:
            result = session.run(query, id=node_id)
            record = result.single()
            return record["deleted"] > 0
    
    # ============ Edge Operations ============
    
    def get_edges(self, edge_type: Optional[str] = None) -> List[GraphEdge]:
        """Get all edges, optionally filtered by type"""
        if edge_type:
            query = """
            MATCH (a:Node)-[r {type: $type}]->(b:Node)
            RETURN r, a.id as source, b.id as target
            """
            params = {"type": edge_type}
        else:
            query = """
            MATCH (a:Node)-[r]->(b:Node)
            RETURN r, a.id as source, b.id as target
            """
            params = {}
        
        with self.session() as session:
            result = session.run(query, **params)
            return [self._record_to_edge(record) for record in result]
    
    def add_edge(self, edge: GraphEdge) -> GraphEdge:
        """Add a new edge between nodes"""
        query = """
        MATCH (a:Node {id: $source})
        MATCH (b:Node {id: $target})
        CREATE (a)-[r:RELATES {
            id: $id,
            type: $type,
            label: $label,
            createdAt: datetime()
        }]->(b)
        RETURN r, a.id as source, b.id as target
        """
        with self.session() as session:
            result = session.run(
                query,
                id=edge.id,
                source=edge.source,
                target=edge.target,
                type=edge.type,
                label=edge.label or edge.type
            )
            record = result.single()
            return self._record_to_edge(record)
    
    def delete_edge(self, edge_id: str) -> bool:
        """Delete an edge by ID"""
        query = """
        MATCH ()-[r {id: $id}]->()
        DELETE r
        RETURN count(r) as deleted
        """
        with self.session() as session:
            result = session.run(query, id=edge_id)
            record = result.single()
            return record["deleted"] > 0
    
    # ============ Graph Operations ============
    
    def get_graph(self) -> Graph:
        """Get the full graph"""
        nodes = self.get_nodes()
        edges = self.get_edges()
        return Graph(nodes=nodes, edges=edges)
    
    def get_stats(self) -> GraphStats:
        """Get graph statistics"""
        query = """
        MATCH (n:Node)
        RETURN n.type as type, count(n) as count
        """
        nodes_by_type: Dict[str, int] = {}
        
        with self.session() as session:
            result = session.run(query)
            for record in result:
                nodes_by_type[record["type"]] = record["count"]
        
        # Get edge stats
        query = """
        MATCH ()-[r]->()
        RETURN r.type as type, count(r) as count
        """
        edges_by_type: Dict[str, int] = {}
        
        with self.session() as session:
            result = session.run(query)
            for record in result:
                edges_by_type[record["type"]] = record["count"]
        
        return GraphStats(
            total_nodes=sum(nodes_by_type.values()),
            total_edges=sum(edges_by_type.values()),
            nodes_by_type=nodes_by_type,
            edges_by_type=edges_by_type,
        )
    
    def get_subgraph(self, center_node_id: str, depth: int = 2) -> Graph:
        """Get a subgraph centered on a node"""
        query = """
        MATCH path = (center:Node {id: $id})-[*0..$depth]-(connected:Node)
        WITH collect(DISTINCT connected) as nodes, collect(DISTINCT relationships(path)) as rels
        UNWIND nodes as n
        WITH collect(n) as nodes, rels
        UNWIND rels as rel_list
        UNWIND rel_list as r
        WITH nodes, collect(DISTINCT r) as edges
        RETURN nodes, edges
        """
        # Note: Cypher doesn't support parameter in relationship depth, so we use string format
        query = f"""
        MATCH path = (center:Node {{id: $id}})-[*0..{depth}]-(connected:Node)
        UNWIND nodes(path) as n
        WITH collect(DISTINCT n) as nodes
        MATCH (a:Node)-[r]->(b:Node)
        WHERE a IN nodes AND b IN nodes
        RETURN nodes, collect(DISTINCT r) as edges, collect(DISTINCT a.id) as sources, collect(DISTINCT b.id) as targets
        """
        
        with self.session() as session:
            result = session.run(query, id=center_node_id)
            record = result.single()
            
            if not record:
                return Graph(nodes=[], edges=[])
            
            nodes = [self._record_to_node(n) for n in record["nodes"]]
            
            # Build edges manually
            edge_query = """
            MATCH (a:Node)-[r]->(b:Node)
            WHERE a.id IN $node_ids AND b.id IN $node_ids
            RETURN r, a.id as source, b.id as target
            """
            node_ids = [n.id for n in nodes]
            edge_result = session.run(edge_query, node_ids=node_ids)
            edges = [self._record_to_edge(r) for r in edge_result]
            
            return Graph(nodes=nodes, edges=edges)
    
    def get_connected_nodes(self, node_id: str, direction: str = "both") -> List[GraphNode]:
        """Get nodes connected to a given node"""
        if direction == "outgoing":
            query = "MATCH (a:Node {id: $id})-[]->(b:Node) RETURN DISTINCT b as node"
        elif direction == "incoming":
            query = "MATCH (a:Node {id: $id})<-[]-(b:Node) RETURN DISTINCT b as node"
        else:  # both
            query = "MATCH (a:Node {id: $id})-[]-(b:Node) RETURN DISTINCT b as node"
        
        with self.session() as session:
            result = session.run(query, id=node_id)
            return [self._record_to_node(record["node"]) for record in result]
    
    def get_path(self, start_id: str, end_id: str) -> Optional[List[str]]:
        """Find shortest path between two nodes using Neo4j"""
        query = """
        MATCH path = shortestPath((start:Node {id: $start})-[*]-(end:Node {id: $end}))
        RETURN [n IN nodes(path) | n.id] as path
        """
        with self.session() as session:
            result = session.run(query, start=start_id, end=end_id)
            record = result.single()
            if record:
                return record["path"]
        return None
    

    # ============ Helper Methods ============
    
    def _record_to_node(self, node_record) -> GraphNode:
        """Convert Neo4j node record to GraphNode"""
        props = dict(node_record)
        # Parse properties from JSON string
        properties_json = props.get("properties_json", "{}")
        try:
            properties = json.loads(properties_json) if properties_json else {}
        except (json.JSONDecodeError, TypeError):
            properties = {}
        
        return GraphNode(
            id=props.get("id", ""),
            type=props.get("type", ""),
            label=props.get("label", ""),
            properties=properties,
            created_at=str(props.get("createdAt", "")),
            updated_at=str(props.get("updatedAt", "")) if props.get("updatedAt") else None,
        )
    
    def _record_to_edge(self, record) -> GraphEdge:
        """Convert Neo4j relationship record to GraphEdge"""
        rel = record["r"]
        rel_props = dict(rel)
        return GraphEdge(
            id=rel_props.get("id", ""),
            source=record["source"],
            target=record["target"],
            type=rel_props.get("type", ""),
            label=rel_props.get("label"),
        )


# Create singleton instance
neo4j_service = Neo4jService()
