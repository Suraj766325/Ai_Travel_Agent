#!/bin/bash
# start.sh - Quick start script for RailMind Travel Agent

echo ""
echo "🚂 RailMind Travel Agent - Quick Start"
echo "======================================="
echo ""

# Check if .env files exist
if [ ! -f "backend/.env" ]; then
  echo "⚠️  backend/.env not found. Copying from example..."
  cp backend/.env.example backend/.env
  echo "📝 Please edit backend/.env and add your API keys!"
  echo "   - GEMINI_API_KEY  → https://aistudio.google.com/"
  echo "   - RAPIDAPI_KEY    → https://rapidapi.com/"
  echo ""
fi

# Install backend deps
echo "📦 Installing backend dependencies..."
cd backend && npm install --silent
cd ..

# Install frontend deps
echo "📦 Installing frontend dependencies..."
cd frontend && npm install --silent
cd ..

echo ""
echo "✅ Dependencies installed!"
echo ""
echo "To start the app, run in two separate terminals:"
echo ""
echo "  Terminal 1 (Backend):"
echo "    cd backend && npm run dev"
echo ""
echo "  Terminal 2 (Frontend):"
echo "    cd frontend && npm start"
echo ""
echo "Then open http://localhost:3000 in your browser."
echo ""
