#!/bin/bash

# Kill any existing processes
pkill -f "node server.js" 2>/dev/null || true
pkill -f "vite.*dev" 2>/dev/null || true

# Start backend
echo "🚀 Starting backend server..."
cd /Users/karthikpazhanivelu/GTAFinanceHub/backend-api
PORT=3001 node server.js &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Test backend
echo "🔍 Testing backend..."
curl -s http://localhost:3001/api/health && echo " ✅ Backend healthy"

# Start frontend
echo "🎨 Starting frontend server..."
cd /Users/karthikpazhanivelu/GTAFinanceHub/frontend/gta-banking-portal
npm run dev &
FRONTEND_PID=$!

# Wait for frontend to start
sleep 10

# Test frontend
echo "🔍 Testing frontend..."
curl -s http://localhost:4174 >/dev/null && echo " ✅ Frontend running"

# Test proxy
echo "🔍 Testing proxy..."
curl -s http://localhost:4174/api/health && echo " ✅ Proxy working"

echo ""
echo "🎉 Both services are running!"
echo "🎯 Frontend: http://localhost:4174"
echo "🚀 Backend: http://localhost:3001"
echo ""
echo "Demo credentials:"
echo "- admin / admin123"
echo "- user / user123"
echo ""
echo "Press Ctrl+C to stop both services"

# Wait for user interrupt
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
wait
