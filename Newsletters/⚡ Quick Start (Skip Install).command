#!/bin/bash

# Quick Start Newsletter Editor (Skip Dependencies Installation)
# Use this if dependencies are already installed for super fast startup

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$SCRIPT_DIR/Newsletter-Editor-App"
BACKEND_DIR="$PROJECT_DIR/backend"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Function to print colored text
print_colored() {
    echo -e "${2}${1}${NC}"
}

# Function to check if a port is in use
port_is_free() {
    ! lsof -i:$1 >/dev/null 2>&1
}

# Function to kill processes on a port
kill_port() {
    if ! port_is_free $1; then
        print_colored "🛑 Killing existing processes on port $1..." "$YELLOW"
        lsof -ti:$1 | xargs kill -9 >/dev/null 2>&1
        sleep 1
    fi
}

# Clear the terminal
clear

# Display banner
print_colored "
╔═══════════════════════════════════════════════════════════════════════╗
║                                                                       ║
║            ⚡ NEWSLETTER EDITOR - QUICK START MODE ⚡               ║
║                                                                       ║
║                     Super Fast Launch (No Install)                   ║
║                                                                       ║
╚═══════════════════════════════════════════════════════════════════════╝
" "$PURPLE"

echo ""
print_colored "🚀 Skipping dependency installation for maximum speed!" "$CYAN"
print_colored "💡 If this fails, use the full startup script instead" "$YELLOW"
echo ""

# Check if project directory exists
if [ ! -d "$PROJECT_DIR" ]; then
    print_colored "❌ Error: Newsletter-Editor-App directory not found!" "$RED"
    print_colored "Looking for: $PROJECT_DIR" "$YELLOW"
    echo ""
    read -p "Press any key to exit..."
    exit 1
fi

# Quick dependency check
cd "$PROJECT_DIR"
if [ ! -d "node_modules" ]; then
    print_colored "❌ Frontend dependencies not found!" "$RED"
    print_colored "Please run the full startup script first: '🚀 Start Newsletter Editor.command'" "$YELLOW"
    echo ""
    read -p "Press any key to exit..."
    exit 1
fi

print_colored "✅ Dependencies found! Proceeding with quick start..." "$GREEN"

# Kill any existing processes on our ports
kill_port 3000
kill_port 5000

print_colored "📁 Working directory: $PROJECT_DIR" "$BLUE"

# Set Python command
PYTHON_CMD="python3"
if ! command -v python3 &> /dev/null; then
    PYTHON_CMD="python"
fi

echo ""
print_colored "⚡ Lightning Fast Startup!" "$GREEN"
print_colored "📊 Backend API: http://localhost:5000" "$CYAN"
print_colored "🌐 Frontend: http://localhost:3000" "$CYAN"
print_colored "🛑 Press Ctrl+C to stop both servers" "$YELLOW"
echo ""

# Function to start backend
start_backend() {
    cd "$BACKEND_DIR"
    print_colored "🔄 Starting Flask backend..." "$BLUE"
    $PYTHON_CMD app.py > /tmp/backend.log 2>&1 &
    BACKEND_PID=$!
    cd "$PROJECT_DIR"
}

# Function to start frontend  
start_frontend() {
    print_colored "🔄 Starting React frontend..." "$BLUE"
    npm run dev > /tmp/frontend.log 2>&1 &
    FRONTEND_PID=$!
}

# Function to cleanup on exit
cleanup() {
    print_colored "\n🛑 Shutting down servers..." "$YELLOW"
    if [ ! -z "$BACKEND_PID" ]; then
        kill $BACKEND_PID 2>/dev/null
    fi
    if [ ! -z "$FRONTEND_PID" ]; then
        kill $FRONTEND_PID 2>/dev/null  
    fi
    
    # Kill any remaining processes on our ports
    kill_port 3000
    kill_port 5000
    
    print_colored "👋 Quick start stopped. Thanks for using Newsletter Editor!" "$GREEN"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Start both servers
start_backend
sleep 2  # Give backend time to start
start_frontend

print_colored "🎉 Both servers launched!" "$GREEN"
print_colored "⏳ Opening browser..." "$YELLOW"

# Open browser after a short delay
sleep 3
if command -v open &> /dev/null; then
    open "http://localhost:3000"
elif command -v xdg-open &> /dev/null; then
    xdg-open "http://localhost:3000"
fi

print_colored "🌐 Application should be opening in your browser now!" "$CYAN"

# Wait for processes
wait $BACKEND_PID $FRONTEND_PID