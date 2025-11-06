#!/usr/bin/env bash
#set -e
if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install 
else
  echo "Dependencies already installed."
fi

npm run dev
