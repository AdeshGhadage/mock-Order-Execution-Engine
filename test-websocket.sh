#!/bin/bash

# WebSocket Demo Test Script
# This script submits an order and connects to WebSocket to show live updates

echo "🚀 Order Execution WebSocket Demo"
echo "=================================================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# Check if wscat is installed
if ! command -v wscat &> /dev/null; then
    echo -e "${YELLOW}⚠️  wscat not found. Installing globally...${NC}"
    npm install -g wscat
    echo ""
fi

# Step 1: Submit order
echo -e "${BLUE}📤 Step 1: Submitting order...${NC}"
echo ""

response=$(curl -s -X POST http://localhost:3000/api/orders/execute \
    -H "Content-Type: application/json" \
    -H "x-user-id: demo-user" \
    -d '{
        "tokenIn": "SOL",
        "tokenOut": "USDC",
        "amountIn": 100,
        "slippageTolerance": 0.01
    }')

echo -e "${GREEN}Response:${NC}"
echo "$response" | jq '.'
echo ""

# Extract order ID
orderId=$(echo "$response" | jq -r '.orderId')

if [ "$orderId" == "null" ] || [ -z "$orderId" ]; then
    echo -e "${YELLOW}❌ Failed to get order ID${NC}"
    exit 1
fi

echo -e "${CYAN}Order ID: $orderId${NC}"
echo ""

# Step 2: Connect to WebSocket
echo -e "${BLUE}📡 Step 2: Connecting to WebSocket...${NC}"
echo -e "${CYAN}WebSocket URL: ws://localhost:3000/api/orders/ws/$orderId${NC}"
echo ""
echo -e "${GREEN}Listening for status updates (press Ctrl+C to exit):${NC}"
echo "=================================================="
echo ""

# Connect to WebSocket and listen for updates
wscat -c "ws://localhost:3000/api/orders/ws/$orderId"
