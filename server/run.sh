#!/usr/bin/env bash
set -e

if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm install \
    @google/genai@^1.28.0 \
    compression@^1.8.1 \
    cors@^2.8.5 \
    dotenv@^17.2.3 \
    express@^5.1.0 \
    firebase-admin@^13.5.0 \
    sanitize-html@^2.17.0

  npm install --save-dev nodemon@^3.1.10
else
  echo "Dependencies already installed."
fi

node src/server.js
