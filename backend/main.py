"""
Main FastAPI application entry point
"""
import sys
import os
import logging
from contextlib import asynccontextmanager

# Add the backend directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from api.router import api_router

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler for startup and shutdown"""
    # Startup
    logger.info("Starting Ontology Platform API...")
    
    # Always connect to Neo4j (required for graph visualization)
    try:
        from services.neo4j_service import neo4j_service
        neo4j_service.connect()
        logger.info("Neo4j connected successfully")
    except Exception as e:
        logger.error(f"Failed to connect to Neo4j: {e}")
        raise RuntimeError("Neo4j connection required for graph visualization")
    
    yield
    
    # Shutdown
    logger.info("Shutting down Ontology Platform API...")
    try:
        from services.neo4j_service import neo4j_service
        neo4j_service.close()
    except Exception:
        pass


# Create FastAPI app
app = FastAPI(
    title=settings.API_TITLE,
    version=settings.API_VERSION,
    description="Ontology-based Internal Control Platform API",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API router
app.include_router(api_router)


@app.get("/")
async def root():
    """Root endpoint with API info"""
    return {
        "name": settings.API_TITLE,
        "version": settings.API_VERSION,
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health")
async def health():
    """Health check endpoint"""
    try:
        from services.neo4j_service import neo4j_service
        neo4j_service._driver.verify_connectivity()
        neo4j_status = "connected"
    except Exception:
        neo4j_status = "disconnected"
    
    return {
        "status": "healthy",
        "version": settings.API_VERSION,
        "neo4j": neo4j_status,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG,
    )
