#!/bin/bash

echo "🚀 Starting GTA Finance Hub - Complete Banking Application"
echo "=========================================================="

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
echo "📁 Working from: $SCRIPT_DIR"

# Function to check if a port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo "⚠️  Port $1 is already in use. Stopping existing process..."
        pkill -f "port.*$1" 2>/dev/null || true
        sleep 2
    fi
}

# Check and clear ports
check_port 3001
check_port 4173

echo "📦 Starting Backend API Server..."
cd "$SCRIPT_DIR/backend-api"
node server.js &
BACKEND_PID=$!

echo "⏳ Waiting for backend to start..."
sleep 3

echo "� Starting Frontend Development Server..."
cd "$SCRIPT_DIR/frontend/gta-banking-portal"
node node_modules/vite/bin/vite.js --host --port 4173 &
FRONTEND_PID=$!

echo ""
echo "✅ GTA Finance Hub is now running!"
echo "========================================="
echo "🔗 Frontend: http://localhost:4173"
echo "🔗 Backend:  http://localhost:3001"
echo "========================================="
echo ""
echo "📋 Test Credentials:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "   Username: user"  
echo "   Password: user123"
echo ""
echo "🛑 To stop all servers, press Ctrl+C"
echo ""

# Function to handle cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ All servers stopped"
    exit 0
}

# Set trap to cleanup on exit
trap cleanup SIGINT SIGTERM

# Wait for user to stop
wait
