#!/bin/bash

echo "Demo Welfare App - Build Script"
echo "================================"

# Install dependencies
echo "Installing dependencies..."
npm install

# Build React app
echo "Building React app..."
npm run build

# Sync with Capacitor (if android exists)
if [ -d "android" ]; then
    echo "Syncing with Android..."
    npx cap sync android
    echo "Open Android Studio with: npx cap open android"
fi

echo "Build complete!"
echo ""
echo "Next steps:"
echo "  - Local dev: npm start"
echo "  - Android APK: npx cap open android"
echo "  - Deploy web: firebase deploy --only hosting"
