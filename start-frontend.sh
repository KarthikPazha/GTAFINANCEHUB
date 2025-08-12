#!/bin/bash

# Simple wrapper to start Vite development server from root directory
echo "🚀 Starting Vite Development Server..."
echo "📁 Navigating to frontend directory..."

cd "$(dirname "$0")/frontend/gta-banking-portal" || {
    echo "❌ Error: Could not find frontend/gta-banking-portal directory"
    exit 1
}

echo "✅ Running from: $(pwd)"
echo "🌐 Starting Vite on http://localhost:4173"
echo ""

# Start Vite development server
node node_modules/vite/bin/vite.js --host --port 4173
