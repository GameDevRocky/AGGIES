#!/usr/bin/env bash
#set -e
if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install 
else
  echo "Dependencies already installed."
fi

# Start Vite on port 5174 for local development (override with PORT env var if needed)
export PORT=${PORT:-5174}
echo "Starting client dev server on port $PORT"
npm run dev -- --port $PORT
