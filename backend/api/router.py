"""
Main API router that combines all route modules
"""
from fastapi import APIRouter
from .schema import router as schema_router
from .graph import router as graph_router
from .rcm import router as rcm_router
from .agent import router as agent_router
from .patterns import router as patterns_router

api_router = APIRouter(prefix="/api")

# Include all routers
api_router.include_router(schema_router)
api_router.include_router(graph_router)
api_router.include_router(rcm_router)
api_router.include_router(agent_router)
api_router.include_router(patterns_router)
