# 🎯 Quick Demo Guide - Visual Testing

## ✅ Your Server is Running!

The Order Execution Engine is running at **http://localhost:3000**

---

## 🎥 Option 1: HTML WebSocket Demo (Recommended for Video)

### **Best for:** Live visualization with beautiful UI

1. **Open the demo page:**
   ```bash
   open ../websocket-demo.html
   # or just double-click the file (it's in the parent directory)
   ```

2. **Submit an order:**
   - Select tokens (e.g., SOL → USDC)
   - Enter amount (e.g., 100)
   - Set slippage (e.g., 1%)
   - Click "Execute Order"

3. **Watch real-time updates:**
   - ⏳ Pending
   - 🔄 Routing (comparing DEXs)
   - 🔨 Building
   - 📤 Submitted
   - ✅ Confirmed (with tx hash and amount)

**What you'll see in terminal:**
```
📥 New order request from user: demo-user-abc123
   100 SOL → USDC
   Slippage: 1.00%

✅ Order submitted successfully: 17c02b90-3319-481a-8bd1-ab836d8663c8
   WebSocket URL: ws://localhost:3000/api/orders/ws/17c02b90-3319-481a-8bd1-ab836d8663c8

🔌 WebSocket connection request for order: 17c02b90-3319-481a-8bd1-ab836d8663c8
✅ WebSocket connected for order: 17c02b90-3319-481a-8bd1-ab836d8663c8
📊 Sending initial status for order 17c02b90-3319-481a-8bd1-ab836d8663c8: pending

[Order 17c02b90-3319-481a-8bd1-ab836d8663c8] Routing decision: raydium selected with price 99.831509

📤 Sending WebSocket update for order 17c02b90-3319-481a-8bd1-ab836d8663c8:
   status: routing
   dexProvider: undefined
   txHash: undefined

📤 Sending WebSocket update for order 17c02b90-3319-481a-8bd1-ab836d8663c8:
   status: confirmed
   dexProvider: raydium
   txHash: f85a7296770...
```

---

## 🔧 Option 2: Postman (Professional Testing)

### **Best for:** API testing and documentation

1. **Import collection:**
   - Open Postman
   - Click "Import"
   - Select `postman_collection.json`

2. **Test Health Check:**
   - Request: `GET http://localhost:3000/health`
   - Click "Send"
   - Should return: `{"status":"ok", "redis":"connected"}`

3. **Submit Order:**
   - Request: `POST http://localhost:3000/api/orders/execute`
   - Headers: `x-user-id: demo-user`
   - Body (JSON):
     ```json
     {
       "tokenIn": "SOL",
       "tokenOut": "USDC",
       "amountIn": 100,
       "slippageTolerance": 0.01
     }
     ```
   - Click "Send"
   - Copy the `orderId` from response

4. **Connect to WebSocket (Postman):**
   - New Request → WebSocket
   - URL: `ws://localhost:3000/api/orders/ws/YOUR_ORDER_ID`
   - Click "Connect"
   - Watch live status updates!

---

## 🖥️ Option 3: Terminal (Command Line)

### **Best for:** Showing technical skills

1. **Submit order and connect to WebSocket:**
   ```bash
   ./test-websocket.sh
   ```

   This script will:
   - Submit an order
   - Show the order ID
   - Automatically connect to WebSocket
   - Display all status updates in terminal

2. **Manual curl + wscat:**
   ```bash
   # Step 1: Submit order
   curl -X POST http://localhost:3000/api/orders/execute \
     -H "Content-Type: application/json" \
     -H "x-user-id: demo-user" \
     -d '{"tokenIn": "SOL", "tokenOut": "USDC", "amountIn": 100, "slippageTolerance": 0.01}'
   
   # Copy the orderId from response
   
   # Step 2: Connect to WebSocket (replace ORDER_ID)
   wscat -c "ws://localhost:3000/api/orders/ws/ORDER_ID"
   ```

---

## 📊 Option 4: Multiple Concurrent Orders

### **Best for:** Demonstrating queue processing

1. **Run the concurrent orders script:**
   ```bash
   chmod +x demo-concurrent-orders.sh
   ./demo-concurrent-orders.sh
   ```

2. **Watch terminal for:**
   - 5 orders submitted simultaneously
   - Queue processing them in parallel
   - Different DEX selections for each order
   - All completing successfully

**Expected output:**
```
🚀 Submitting 5 concurrent orders...
================================================
📤 User 1: Submitting order (100 SOL → USDC)
✅ Order submitted: abc123...
📤 User 2: Submitting order (75 SOL → USDC)
✅ Order submitted: def456...
...
================================================
✅ All 5 orders submitted successfully!
```

---

## 🎬 Perfect Demo Flow (2 minutes)

### **Timeline:**

**0:00-0:15 - Introduction**
- Show VSCode with project structure
- Mention: Fastify, TypeScript, BullMQ, PostgreSQL

**0:15-0:30 - System Start**
- Show terminal with `npm run dev`
- Highlight health check response
- Show Docker containers running

**0:30-1:00 - Single Order (HTML Demo)**
- Open `websocket-demo.html`
- Fill form and submit
- **Split screen:** WebSocket UI (left) + Terminal logs (right)
- Show live status updates appearing in both

**1:00-1:30 - Multiple Orders**
- Run `./demo-concurrent-orders.sh`
- Show terminal processing 5 orders in parallel
- Highlight different DEX routing decisions

**1:30-1:45 - Database Check**
```bash
docker exec -it order-engine-postgres psql -U postgres -d order_engine \
  -c "SELECT id, status, dex_provider, amount_in, amount_out FROM orders ORDER BY created_at DESC LIMIT 5;"
```

**1:45-2:00 - Wrap Up**
- Mention error handling with retry logic
- Show GitHub repo
- Thank viewers

---

## 📋 Quick Commands Reference

### Health Check
```bash
curl http://localhost:3000/health | jq
```

### Submit Order
```bash
curl -X POST http://localhost:3000/api/orders/execute \
  -H "Content-Type: application/json" \
  -H "x-user-id: demo-user" \
  -d '{"tokenIn": "SOL", "tokenOut": "USDC", "amountIn": 100, "slippageTolerance": 0.01}' | jq
```

### Get Order Status
```bash
curl http://localhost:3000/api/orders/ORDER_ID | jq
```

### WebSocket Connection (wscat)
```bash
wscat -c "ws://localhost:3000/api/orders/ws/ORDER_ID"
```

### View Recent Orders (Database)
```bash
docker exec -it order-engine-postgres psql -U postgres -d order_engine \
  -c "SELECT id, user_id, status, dex_provider, amount_in, amount_out, created_at FROM orders ORDER BY created_at DESC LIMIT 10;"
```

### View Queue Status
```bash
# Install Redis CLI if needed: brew install redis
redis-cli -p 6379 KEYS "bull:order-execution:*"
```

---

## 🎨 Screen Layout for Recording

### **Recommended Layout:**

```
┌─────────────────────────────────────────┐
│  Browser (websocket-demo.html)          │
│  - Live status updates                  │
│  - Beautiful colored UI                 │
├─────────────────────────────────────────┤
│  Terminal (npm run dev logs)            │
│  - Enhanced logging with emojis         │
│  - Shows routing decisions              │
│  - WebSocket connection status          │
└─────────────────────────────────────────┘
```

**Or for Postman demo:**

```
┌──────────────────┬──────────────────────┐
│  Postman         │  Terminal            │
│  - API requests  │  - Server logs       │
│  - WebSocket tab │  - Routing decisions │
└──────────────────┴──────────────────────┘
```

---

## ✨ Terminal Output Features

Your enhanced terminal now shows:

- 📥 **Order submissions** with details
- 🔌 **WebSocket connections** with URLs
- 📤 **Status updates** being sent
- 🔄 **Routing decisions** (which DEX chosen and why)
- ✅ **Order completions** with results
- ❌ **Errors** clearly marked

Example output:
```
📥 New order request from user: demo-user
   100 SOL → USDC
   Slippage: 1.00%

✅ Order submitted successfully: 17c02b90-3319-481a-8bd1-ab836d8663c8
   WebSocket URL: ws://localhost:3000/api/orders/ws/17c02b90-3319-481a-8bd1-ab836d8663c8

[Order 17c02b90-3319-481a-8bd1-ab836d8663c8] Routing decision: raydium selected with price 99.83

Order 17c02b90-3319-481a-8bd1-ab836d8663c8 completed successfully
```

---

## 🐛 Troubleshooting

### WebSocket connection fails
- **Check URL format:** `ws://localhost:3000/api/orders/ws/ORDER_ID`
- **Not:** ~~`ws://localhost:3000/ws?orderId=ORDER_ID`~~

### No logs showing
- Make sure `npm run dev` is running in a visible terminal
- Logs include emojis for easy visual scanning

### wscat not found
```bash
npm install -g wscat
```

---

## 🎥 Recording Tips

1. **Increase font sizes:**
   - Terminal: 16-18pt
   - Browser: Zoom to 125-150%

2. **Use dark themes:**
   - Easier on eyes for video
   - Looks more professional

3. **Clean up:**
   - Close unnecessary apps
   - Clear browser history/cache
   - Hide bookmarks bar

4. **Practice once:**
   - Do a dry run
   - Time yourself
   - Adjust pace

5. **Narrate clearly:**
   - Explain what you're doing
   - Pause for effect
   - Show enthusiasm!

---

## 🚀 Ready to Demo!

Everything is set up. Choose your preferred method:

1. 🌐 **HTML Demo** (`websocket-demo.html`) - Most visual, best for video
2. 🔧 **Postman** - Professional API testing tool
3. 🖥️ **Terminal** (`./test-websocket.sh`) - Technical command-line demo
4. 📊 **Concurrent** (`./demo-concurrent-orders.sh`) - Show scalability

**Good luck with your demo! 🎬**
