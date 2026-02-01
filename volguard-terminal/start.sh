#!/bin/bash

echo "🚀 Starting VolGuard Terminal..."
echo "================================"

# Check if VG_DB_PATH is set
if [ -z "$VG_DB_PATH" ]; then
    echo "⚠️  WARNING: VG_DB_PATH not set!"
    echo "   Please set it: export VG_DB_PATH=/path/to/volguard.db"
    exit 1
fi

# Start backend in background
echo "Starting backend..."
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8080 &
BACKEND_PID=$!
cd ..

# Wait for backend to be ready
echo "Waiting for backend to start..."
sleep 5

# Start frontend
echo "Starting frontend..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ VolGuard Terminal Started!"
echo "================================"
echo "Backend:  http://localhost:8080"
echo "Frontend: http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop both services"

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
