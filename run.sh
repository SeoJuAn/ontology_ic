#!/bin/bash

set -e

echo "============================================"
echo "  Ontology Platform - Docker Startup Script"
echo "============================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check for --clean flag
CLEAN_VOLUMES=false
if [[ "$1" == "--clean" ]]; then
    CLEAN_VOLUMES=true
fi

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}Error: Docker is not running. Please start Docker first.${NC}"
    exit 1
fi

# Clean volumes only if --clean flag is passed
if [ "$CLEAN_VOLUMES" = true ]; then
    echo -e "${YELLOW}[1/4] Cleaning up Neo4j volumes (--clean flag)...${NC}"
    docker compose down -v 2>/dev/null || true
    docker volume rm ontology_neo4j_data 2>/dev/null || true
    docker volume rm ontology_neo4j_logs 2>/dev/null || true
    echo -e "${GREEN}      Volumes removed.${NC}"
else
    echo -e "${YELLOW}[1/4] Keeping existing data (use --clean to reset)...${NC}"
fi
echo ""

echo -e "${YELLOW}[2/4] Building Docker images...${NC}"
docker compose build
echo -e "${GREEN}      Build complete.${NC}"
echo ""

echo -e "${YELLOW}[3/4] Starting services...${NC}"
docker compose up -d
echo ""

echo -e "${YELLOW}[4/4] Waiting for services to be healthy...${NC}"
echo ""

# Wait for Neo4j
echo -n "  Neo4j:    "
until docker compose exec -T neo4j wget --no-verbose --tries=1 --spider http://localhost:7474 2>/dev/null; do
    echo -n "."
    sleep 2
done
echo -e " ${GREEN}Ready${NC}"

# Wait for Backend
echo -n "  Backend:  "
until curl -sf http://localhost:8010/health > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo -e " ${GREEN}Ready${NC}"

# Wait for Frontend
echo -n "  Frontend: "
until curl -sf http://localhost:3010 > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo -e " ${GREEN}Ready${NC}"

echo ""
echo "============================================"
echo -e "${GREEN}  All services are running!${NC}"
echo "============================================"
echo ""
echo -e "  ${BLUE}Frontend:${NC}  http://localhost:3010"
echo -e "  ${BLUE}Backend:${NC}   http://localhost:8010"
echo -e "  ${BLUE}Neo4j:${NC}     http://localhost:7474"
echo ""
echo -e "  Neo4j credentials: ${YELLOW}neo4j / ontology123${NC}"
echo ""
echo -e "  To view logs:  ${YELLOW}docker compose logs -f${NC}"
echo -e "  To stop:       ${YELLOW}docker compose down${NC}"
echo ""
