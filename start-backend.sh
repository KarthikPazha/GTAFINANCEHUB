#!/bin/bash

# Simple wrapper to start backend server from root directory
echo "📦 Starting Backend API Server..."
echo "📁 Navigating to backend directory..."

cd "$(dirname "$0")/backend-api" || {
    echo "❌ Error: Could not find backend-api directory"
    exit 1
}

echo "✅ Running from: $(pwd)"
echo "🌐 Starting API server on http://localhost:3001"
echo ""

# Start Node.js server
node server.js
