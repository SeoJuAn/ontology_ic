"""
Pydantic models for Agent interactions
"""
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any


class AgentContext(BaseModel):
    """Context for agent conversation"""
    selected_rcm: Optional[str] = Field(default=None, alias="selectedRcm")
    selected_sample: Optional[str] = Field(default=None, alias="selectedSample")
    selected_nodes: List[str] = Field(default_factory=list, alias="selectedNodes")
    
    class Config:
        populate_by_name = True


class AgentChatRequest(BaseModel):
    """Request to chat with the agent"""
    message: str
    context: AgentContext = Field(default_factory=AgentContext)
    conversation_id: Optional[str] = Field(default=None, alias="conversationId")
    
    class Config:
        populate_by_name = True


class SuggestedAction(BaseModel):
    """An action suggested by the agent"""
    type: str  # e.g., "navigate", "execute_checkpoint", "create_node"
    label: str
    data: Dict[str, Any] = Field(default_factory=dict)


class GraphUpdate(BaseModel):
    """Updates to the graph suggested by agent"""
    nodes_created: List[Dict[str, Any]] = Field(default_factory=list, alias="nodesCreated")
    edges_created: List[Dict[str, Any]] = Field(default_factory=list, alias="edgesCreated")
    nodes_updated: List[str] = Field(default_factory=list, alias="nodesUpdated")
    
    class Config:
        populate_by_name = True


class AgentChatResponse(BaseModel):
    """Response from agent chat"""
    message: str
    referenced_nodes: List[str] = Field(default_factory=list, alias="referencedNodes")
    suggested_actions: List[SuggestedAction] = Field(default_factory=list, alias="suggestedActions")
    graph_updates: Optional[GraphUpdate] = Field(default=None, alias="graphUpdates")
    conversation_id: str = Field(alias="conversationId")
    
    class Config:
        populate_by_name = True


class AgentContextResponse(BaseModel):
    """Response with context information for a specific RCM"""
    rcm_id: str = Field(alias="rcmId")
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
    summary: str
    checkpoints: List[Dict[str, Any]] = Field(default_factory=list)
    
    class Config:
        populate_by_name = True
