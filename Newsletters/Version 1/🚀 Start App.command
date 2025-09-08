#!/bin/bash

# AI-Powered Newsletter Editor Startup Script
# This script will navigate to the project directory and start the development server

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$SCRIPT_DIR/AI-Powered Newsletter Editor"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Function to print colored text
print_colored() {
    echo -e "${2}${1}${NC}"
}

# Clear the terminal
clear

# Display banner
print_colored "
╔═══════════════════════════════════════════════════════════════════════╗
║                                                                       ║
║           🚀 AI-POWERED NEWSLETTER EDITOR STARTUP SCRIPT 🚀          ║
║                                                                       ║
║                    Developed by Alexandru Dima                        ║
║                     and Connor Proudlock                              ║
║                                                                       ║
╚═══════════════════════════════════════════════════════════════════════╝
" "$PURPLE"

echo ""
print_colored "🎯 Theme: #2EA3F2 (Modern & Sleek with Montserrat Font)" "$CYAN"
print_colored "🤖 Features: AI Assistant, Image Generator, Block Editor, Export Tools" "$CYAN"
echo ""

# Check if project directory exists
if [ ! -d "$PROJECT_DIR" ]; then
    print_colored "❌ Error: Project directory not found!" "$RED"
    print_colored "Looking for: $PROJECT_DIR" "$YELLOW"
    echo ""
    print_colored "Please ensure the 'AI-Powered Newsletter Editor' folder is in the same directory as this script." "$YELLOW"
    echo ""
    read -p "Press any key to exit..."
    exit 1
fi

# Change to project directory
cd "$PROJECT_DIR"

print_colored "📁 Changing to project directory: $PROJECT_DIR" "$BLUE"

# Check if package.json exists
if [ ! -f "package.json" ]; then
    print_colored "❌ Error: package.json not found in project directory!" "$RED"
    print_colored "Make sure you're in a valid Vite/React project directory." "$YELLOW"
    echo ""
    read -p "Press any key to exit..."
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    print_colored "📦 Node modules not found. Installing dependencies..." "$YELLOW"
    
    # Check if npm is installed
    if ! command -v npm &> /dev/null; then
        print_colored "❌ Error: npm is not installed!" "$RED"
        print_colored "Please install Node.js and npm first:" "$YELLOW"
        print_colored "https://nodejs.org/" "$CYAN"
        echo ""
        read -p "Press any key to exit..."
        exit 1
    fi
    
    # Install dependencies
    print_colored "🔄 Running npm install..." "$BLUE"
    npm install
    
    if [ $? -eq 0 ]; then
        print_colored "✅ Dependencies installed successfully!" "$GREEN"
    else
        print_colored "❌ Failed to install dependencies!" "$RED"
        echo ""
        read -p "Press any key to exit..."
        exit 1
    fi
else
    print_colored "✅ Dependencies already installed" "$GREEN"
fi

echo ""
print_colored "🌟 Starting the development server..." "$BLUE"

# Check if vite is available in node_modules
if [ ! -f "node_modules/.bin/vite" ] && [ ! -f "node_modules/vite/bin/vite.js" ]; then
    print_colored "⚠️  Vite not found in node_modules, installing..." "$YELLOW"
    npm install vite@latest
fi

print_colored "🎉 Application will open in your default browser" "$GREEN"
print_colored "🌐 Default URL: http://localhost:3000 (or similar)" "$CYAN"
echo ""
print_colored "📋 Features Available:" "$BLUE"
echo "   • AI Assistant (Perplexity API Integration)"
echo "   • AI Image Generator (Stability AI Integration)" 
echo "   • Block-based Editor (Text, Images, Buttons, Dividers)"
echo "   • Products Tab for AI Context"
echo "   • Export Tools (HTML, Email HTML, PDF, Text)"
echo "   • Dark Mode & Settings"
echo "   • API Status Monitoring"
echo ""
print_colored "⚙️  To configure API keys, check the .env file or use Settings in the app" "$YELLOW"
echo ""
print_colored "🛑 To stop the server, press Ctrl+C in the terminal" "$YELLOW"
echo ""

# Function to start development server with fallbacks
start_server() {
    # Method 1: Try npm run dev (most common)
    if grep -q '"dev"' package.json; then
        print_colored "🔄 Method 1: Trying 'npm run dev'..." "$BLUE"
        npm run dev
        return $?
    fi
    
    # Method 2: Try npx vite
    if command -v npx &> /dev/null; then
        print_colored "🔄 Method 2: Trying 'npx vite'..." "$BLUE"
        npx vite
        return $?
    fi
    
    # Method 3: Try local vite binary
    if [ -f "node_modules/.bin/vite" ]; then
        print_colored "🔄 Method 3: Trying local vite binary..." "$BLUE"
        ./node_modules/.bin/vite
        return $?
    fi
    
    # Method 4: Try node modules vite directly
    if [ -f "node_modules/vite/bin/vite.js" ]; then
        print_colored "🔄 Method 4: Trying node vite directly..." "$BLUE"
        node node_modules/vite/bin/vite.js
        return $?
    fi
    
    return 1
}

# Start the server
if start_server; then
    print_colored "✅ Development server started successfully!" "$GREEN"
else
    print_colored "❌ All methods failed to start the development server!" "$RED"
    echo ""
    print_colored "🔍 Troubleshooting Guide:" "$YELLOW"
    echo ""
    echo "1. 📋 Check package.json content:"
    if [ -f "package.json" ]; then
        echo "   ✅ package.json exists"
        if grep -q '"dev"' package.json; then
            echo "   ✅ 'dev' script found"
        else
            echo "   ❌ 'dev' script missing"
            echo "   💡 Try adding: \"dev\": \"vite\" to scripts section"
        fi
        if grep -q 'vite' package.json; then
            echo "   ✅ Vite dependency found"
        else
            echo "   ❌ Vite dependency missing"
            echo "   💡 Run: npm install vite@latest --save-dev"
        fi
    else
        echo "   ❌ package.json not found"
    fi
    echo ""
    echo "2. 🔧 Manual commands to try:"
    echo "   npm install"
    echo "   npm install vite@latest --save-dev"
    echo "   npm run dev"
    echo ""
    echo "3. 🌐 Alternative start methods:"
    echo "   npx vite"
    echo "   ./node_modules/.bin/vite"
    echo ""
    print_colored "📝 If issues persist, check the Vite documentation:" "$CYAN"
    print_colored "https://vitejs.dev/guide/" "$CYAN"
fi

# Keep the terminal window open after the server stops
echo ""
print_colored "🏁 Development server has stopped." "$YELLOW"
print_colored "Thank you for using AI-Powered Newsletter Editor!" "$GREEN"
echo ""
read -p "Press any key to close this window..."