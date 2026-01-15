#!/bin/bash
set -e

echo "Installing dependencies..."
cd client
npm ci

echo "Building application..."
npm run build

echo "Build complete! Output in client/dist"
