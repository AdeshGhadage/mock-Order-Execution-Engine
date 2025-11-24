#!/bin/bash

# Demo Script: Submit 5 Concurrent Orders
# This script demonstrates the queue processing capability

echo "🚀 Submitting 5 concurrent orders..."
echo "================================================"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to submit order
submit_order() {
    local user_id=$1
    local amount=$2
    local token_in=$3
    local token_out=$4
    
    echo -e "${BLUE}📤 User $user_id: Submitting order ($amount $token_in → $token_out)${NC}"
    
    response=$(curl -s -X POST http://localhost:3000/api/orders/execute \
        -H "Content-Type: application/json" \
        -H "x-user-id: demo-user-$user_id" \
        -d "{
            \"tokenIn\": \"$token_in\",
            \"tokenOut\": \"$token_out\",
            \"amountIn\": $amount,
            \"slippageTolerance\": 0.01
        }")
    
    order_id=$(echo $response | jq -r '.orderId')
    echo -e "${GREEN}✅ Order submitted: $order_id${NC}"
    echo ""
}

# Submit 5 orders in parallel
submit_order 1 100 "SOL" "USDC" &
sleep 0.2
submit_order 2 75 "SOL" "USDC" &
sleep 0.2
submit_order 3 150 "USDC" "SOL" &
sleep 0.2
submit_order 4 50 "SOL" "BONK" &
sleep 0.2
submit_order 5 200 "SOL" "USDC" &

# Wait for all background processes to complete
wait

echo "================================================"
echo -e "${GREEN}✅ All 5 orders submitted successfully!${NC}"
echo ""
echo -e "${YELLOW}💡 Check your server terminal to see:${NC}"
echo "   - Queue processing multiple orders"
echo "   - DEX routing decisions for each order"
echo "   - Parallel execution"
echo "   - Order completions"
echo ""
echo -e "${YELLOW}📊 View orders in database:${NC}"
echo "   docker exec -it order-engine-postgres psql -U postgres -d order_engine -c \"SELECT id, status, dex_provider, amount_in, amount_out FROM orders ORDER BY created_at DESC LIMIT 5;\""
echo ""
