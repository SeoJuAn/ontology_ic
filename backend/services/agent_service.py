"""
Service for AI Agent interactions
"""
import uuid
from typing import Dict, Any, List, Optional
from services.llm_service import LLMService
from services.graph_service import GraphService
from models.graph import Graph
from models.agent import AgentContext, AgentChatResponse, SuggestedAction, GraphUpdate


class AgentService:
    """Service for AI Agent that understands the ontology graph"""
    
    def __init__(self):
        self.llm = LLMService()
        self.graph = GraphService()
        self._conversations: Dict[str, List[Dict[str, str]]] = {}
    
    async def chat(
        self,
        message: str,
        context: AgentContext,
        conversation_id: Optional[str] = None
    ) -> AgentChatResponse:
        """Chat with the agent"""
        
        # Generate conversation ID if not provided
        if not conversation_id:
            conversation_id = str(uuid.uuid4())
        
        # Get conversation history
        history = self._conversations.get(conversation_id, [])
        
        # Build graph context
        graph_context = self._build_graph_context(context)
        
        # Call LLM
        response_text = await self.llm.chat(message, graph_context, history)
        
        # Parse response for referenced nodes
        referenced_nodes = self._extract_node_references(response_text)
        
        # Generate suggested actions
        suggested_actions = self._generate_suggestions(message, response_text, context)
        
        # Update conversation history
        history.append({"role": "user", "content": message})
        history.append({"role": "assistant", "content": response_text})
        self._conversations[conversation_id] = history[-20:]  # Keep last 20 messages
        
        return AgentChatResponse(
            message=response_text,
            referenced_nodes=referenced_nodes,
            suggested_actions=suggested_actions,
            graph_updates=None,  # No automatic graph updates for now
            conversation_id=conversation_id,
        )
    
    def get_context(self, rcm_id: str) -> Dict[str, Any]:
        """Get graph context for a specific RCM or control"""
        subgraph = self.graph.get_subgraph(rcm_id, depth=2)
        
        # Find checkpoints connected to this node
        checkpoints = []
        for edge in subgraph.edges:
            if edge.type == "HAS_CHECKPOINT":
                checkpoint_node = self.graph.get_node(edge.target)
                if checkpoint_node:
                    checkpoints.append({
                        "id": checkpoint_node.id,
                        "method": checkpoint_node.properties.get("method"),
                        "description": checkpoint_node.properties.get("description"),
                        "status": checkpoint_node.properties.get("status", "pending"),
                    })
        
        return {
            "rcmId": rcm_id,
            "nodes": [n.model_dump(by_alias=True) for n in subgraph.nodes],
            "edges": [e.model_dump(by_alias=True) for e in subgraph.edges],
            "summary": self._summarize_subgraph(subgraph),
            "checkpoints": checkpoints,
        }
    
    def _build_graph_context(self, context: AgentContext) -> str:
        """Build a text representation of the graph context for LLM"""
        
        if context.selected_rcm:
            # Get subgraph centered on selected RCM
            subgraph = self.graph.get_subgraph(context.selected_rcm, depth=2)
            return self._format_subgraph(subgraph, context.selected_rcm)
        
        # Otherwise, provide a summary of the full graph
        return self._summarize_full_graph()
    
    def _format_subgraph(self, graph: Graph, center_id: str) -> str:
        """Format a subgraph for LLM context"""
        lines = [f"## Graph Context (centered on {center_id})\n"]
        
        # Group nodes by type
        nodes_by_type: Dict[str, List] = {}
        for node in graph.nodes:
            if node.type not in nodes_by_type:
                nodes_by_type[node.type] = []
            nodes_by_type[node.type].append(node)
        
        for node_type, nodes in nodes_by_type.items():
            lines.append(f"\n### {node_type}s:")
            for node in nodes:
                is_center = " (SELECTED)" if node.id == center_id else ""
                lines.append(f"- [{node.id}] {node.label}{is_center}")
                
                # Add key properties
                if node.type == "CheckPoint":
                    lines.append(f"  - Method: {node.properties.get('method', 'N/A')}")
                    lines.append(f"  - Status: {node.properties.get('status', 'pending')}")
                elif node.type == "Risk":
                    lines.append(f"  - Likelihood: {node.properties.get('likelihood', 'N/A')}")
                    lines.append(f"  - Impact: {node.properties.get('impact', 'N/A')}")
                elif node.type == "Control":
                    lines.append(f"  - Nature: {node.properties.get('nature', 'N/A')}")
                    lines.append(f"  - Frequency: {node.properties.get('frequency', 'N/A')}")
        
        # Add relationships
        lines.append("\n### Relationships:")
        for edge in graph.edges:
            lines.append(f"- [{edge.source}] --[{edge.type}]--> [{edge.target}]")
        
        return "\n".join(lines)
    
    def _summarize_full_graph(self) -> str:
        """Create a summary of the full graph"""
        stats = self.graph.get_stats()
        
        lines = ["## Full Graph Summary\n"]
        lines.append(f"Total Nodes: {stats.total_nodes}")
        lines.append(f"Total Edges: {stats.total_edges}")
        
        lines.append("\n### Nodes by Type:")
        for node_type, count in stats.nodes_by_type.items():
            lines.append(f"- {node_type}: {count}")
        
        lines.append("\n### Relationships by Type:")
        for edge_type, count in stats.edges_by_type.items():
            lines.append(f"- {edge_type}: {count}")
        
        # List some key nodes
        lines.append("\n### Key Nodes:")
        for node_type in ["Process", "Risk", "Control"]:
            nodes = self.graph.get_nodes(node_type)
            for node in nodes[:5]:  # Limit to 5 per type
                lines.append(f"- [{node.id}] {node.label} ({node_type})")
        
        return "\n".join(lines)
    
    def _summarize_subgraph(self, graph: Graph) -> str:
        """Create a brief summary of a subgraph"""
        node_types = {}
        for node in graph.nodes:
            node_types[node.type] = node_types.get(node.type, 0) + 1
        
        parts = [f"{count} {ntype}{'s' if count > 1 else ''}" for ntype, count in node_types.items()]
        return f"Subgraph contains: {', '.join(parts)}, {len(graph.edges)} relationships"
    
    def _extract_node_references(self, text: str) -> List[str]:
        """Extract node IDs referenced in the response"""
        import re
        # Find all [node-id] patterns
        matches = re.findall(r'\[([a-zA-Z0-9-_]+)\]', text)
        # Filter to only existing nodes
        existing_nodes = {n.id for n in self.graph.get_nodes()}
        return [m for m in matches if m in existing_nodes]
    
    def _generate_suggestions(
        self,
        message: str,
        response: str,
        context: AgentContext
    ) -> List[SuggestedAction]:
        """Generate action suggestions based on the conversation"""
        suggestions = []
        
        message_lower = message.lower()
        
        # If asking about graph, suggest navigation
        if "그래프" in message_lower or "graph" in message_lower or "관계" in message_lower:
            suggestions.append(SuggestedAction(
                type="navigate",
                label="View in Graph",
                data={"target": "/ontology"}
            ))
        
        # If asking about checkpoints, suggest execution
        if "체크포인트" in message_lower or "checkpoint" in message_lower or "검증" in message_lower:
            if context.selected_rcm:
                suggestions.append(SuggestedAction(
                    type="execute_checkpoint",
                    label="Execute CheckPoints",
                    data={"rcmId": context.selected_rcm}
                ))
        
        # If discussing risks, suggest risk view
        if "위험" in message_lower or "risk" in message_lower:
            suggestions.append(SuggestedAction(
                type="navigate",
                label="View Risk Matrix",
                data={"target": "/"}
            ))
        
        return suggestions[:3]  # Limit to 3 suggestions
