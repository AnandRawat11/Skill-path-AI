#!/bin/bash

# SkillPath-AI Starter Script
# This script starts both the backend server and the frontend client concurrently.

# Color codes for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}Starting SkillPath-AI...${NC}"

# Function to kill background processes on exit
cleanup() {
    echo -e "\n${BLUE}Shutting down processes...${NC}"
    kill $SERVER_PID $CLIENT_PID 2>/dev/null
    exit
}

# Trap SIGINT (Ctrl+C) and SIGTERM
trap cleanup SIGINT SIGTERM

# 1. Start Source Path for potential path issues (especially on macOS)
export PATH=$PATH:/usr/local/bin:/opt/homebrew/bin

# 2. Check and install dependencies for server
echo -e "${GREEN}Checking server dependencies...${NC}"
cd server
if [ ! -d "node_modules" ]; then
    npm install
fi
echo -e "${GREEN}Launching Server [Port 5001]...${NC}"
npm run dev &
SERVER_PID=$!
cd ..

# 3. Check and install dependencies for client
echo -e "${GREEN}Checking client dependencies...${NC}"
cd client
if [ ! -d "node_modules" ]; then
    npm install
fi
echo -e "${GREEN}Launching Client [Vite]...${NC}"
npm run dev &
CLIENT_PID=$!
cd ..

echo -e "${BLUE}SkillPath-AI is running!${NC}"
echo -e "Backend: http://localhost:5001"
echo -e "Frontend: http://localhost:5173 (default)"
echo -e "Press Ctrl+C to stop both services."

# Wait for background processes to finish
wait $SERVER_PID $CLIENT_PID
