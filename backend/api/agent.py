"""
API routes for AI Agent interactions
"""
from fastapi import APIRouter
from models.agent import AgentChatRequest, AgentChatResponse, AgentContext
from services.agent_service import AgentService

router = APIRouter(prefix="/agent", tags=["Agent"])


@router.post("/chat", response_model=AgentChatResponse)
async def chat(request: AgentChatRequest):
    """
    Chat with the AI Agent
    
    The agent has access to the ontology graph and can:
    - Answer questions about the internal control structure
    - Reference specific nodes in the graph
    - Suggest actions based on the context
    """
    service = AgentService()
    return await service.chat(
        message=request.message,
        context=request.context,
        conversation_id=request.conversation_id,
    )


@router.get("/context/{rcm_id}")
async def get_context(rcm_id: str):
    """
    Get the graph context for a specific RCM/Control
    
    Returns:
    - Related nodes (Process, Risk, CheckPoints, etc.)
    - Edges connecting them
    - Summary of the subgraph
    - List of checkpoints with their status
    """
    service = AgentService()
    return service.get_context(rcm_id)


@router.post("/clear-history")
async def clear_history(conversation_id: str):
    """Clear conversation history for a specific conversation"""
    service = AgentService()
    if conversation_id in service._conversations:
        del service._conversations[conversation_id]
        return {"message": "Conversation history cleared"}
    return {"message": "Conversation not found"}
