#!/bin/bash

echo "🔍 GTA Finance Backend Diagnostic & Startup"
echo "============================================="
echo ""

# Check if port 3001 is in use
echo "🔍 Checking port 3001..."
if lsof -i :3001 > /dev/null 2>&1; then
    echo "❌ Port 3001 is in use. Killing processes..."
    lsof -ti :3001 | xargs kill -9 2>/dev/null
    echo "✅ Port 3001 cleared"
else
    echo "✅ Port 3001 is available"
fi

echo ""

# Navigate to backend directory
echo "📂 Navigating to backend directory..."
cd /Users/karthikpazhanivelu/GTAFinanceHub/backend-api

# Check if we're in the right directory
if [ ! -f "server.js" ]; then
    echo "❌ server.js not found! Please run this from the GTAFinanceHub directory"
    exit 1
fi

echo "✅ Found server.js"

# Check Node.js and npm
echo "🔍 Checking Node.js and npm..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found! Please install Node.js"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm not found! Please install npm"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo "✅ npm version: $(npm --version)"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install
echo "✅ Dependencies installed"

# Start the server
echo ""
echo "🚀 Starting GTA Finance Backend Server..."
echo "📋 Test credentials will be displayed..."
echo "🌐 Server will run on http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Start the server
node server.js
