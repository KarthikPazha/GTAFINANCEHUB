#!/bin/bash

echo "🚀 Starting GTA Finance Hub Backend Server"
echo "=========================================="
echo ""

# Navigate to backend directory
cd "$(dirname "$0")/backend-api"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo "✅ Dependencies installed!"
    echo ""
fi

# Start the server
echo "🔥 Starting backend server on port 3001..."
echo "📋 Competition credentials will be displayed..."
echo ""

# Run the server
node server.js
