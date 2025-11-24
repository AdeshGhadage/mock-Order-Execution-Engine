# Quick Start Guide - Order Execution Engine

## ✅ Your Server is Now Running!

The Order Execution Engine is successfully running at **http://localhost:3000**

## What Was Fixed

### The Error
```
Error: DATABASE_URL environment variable is not set
```

### The Solution
1. ✅ Created `.env` file with all required environment variables
2. ✅ Changed PostgreSQL port from 5432 to 5433 (to avoid conflicts)
3. ✅ Started Docker services (PostgreSQL on 5433, Redis on 6379)
4. ✅ Ran database migrations
5. ✅ Fixed Redis configuration (added `maxRetriesPerRequest: null` for BullMQ)
6. ✅ Server started successfully!

## Services Running

- **API Server:** http://localhost:3000
- **PostgreSQL:** localhost:5433 (Docker)
- **Redis:** localhost:6379 (Docker)

## Quick Test Commands

### 1. Health Check
```bash
curl http://localhost:3000/health
```

### 2. Submit an Order
```bash
curl -X POST http://localhost:3000/api/orders/execute \
  -H "Content-Type: application/json" \
  -H "x-user-id: test-user" \
  -d '{
    "tokenIn": "SOL",
    "tokenOut": "USDC",
    "amountIn": 100
  }'
```

This will return an order ID like:
```json
{
  "orderId": "8f9e8eae-7e0b-4a38-8a48-32fb939d928c",
  "status": "pending",
  "message": "Order submitted successfully. Connect to WebSocket for live updates.",
  "wsUrl": "/api/orders/ws/8f9e8eae-7e0b-4a38-8a48-32fb939d928c"
}
```

### 3. Check Order Status
```bash
curl http://localhost:3000/api/orders/YOUR_ORDER_ID
```

### 4. Test Multiple Orders
```bash
npm run build
tsx src/scripts/test-multiple-orders.ts
```

## Environment Variables (.env file)

The following environment variables have been configured:

```env
# Server Configuration
PORT=3000
HOST=0.0.0.0
NODE_ENV=development

# Database Configuration (Note: port 5433 instead of 5432)
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/order_engine

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379

# Queue Configuration
MAX_CONCURRENT_ORDERS=10
ORDERS_PER_MINUTE=100
```

## Docker Services

### Start Services
```bash
docker-compose up -d
```

### Stop Services
```bash
docker-compose down
```

### View Logs
```bash
docker-compose logs -f
```

### Check Service Status
```bash
docker-compose ps
```

## Development Commands

### Start Development Server (Already Running)
```bash
npm run dev
```

### Run Tests
```bash
npm test
```

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

## WebSocket Testing

You can connect to the WebSocket endpoint to see live order updates:

```javascript
const ws = new WebSocket('ws://localhost:3000/api/orders/ws/YOUR_ORDER_ID');

ws.onmessage = (event) => {
  const update = JSON.parse(event.data);
  console.log('Order Status:', update.status);
};
```

Expected status flow:
1. **pending** - Order received and queued
2. **routing** - Comparing DEX prices
3. **building** - Creating transaction
4. **submitted** - Transaction sent
5. **confirmed** - Order executed successfully ✅

## Troubleshooting

### If Port 5432 is Already in Use
We've already fixed this by using port 5433. If you need to change it back:
1. Stop any existing PostgreSQL: `brew services stop postgresql` (if using Homebrew)
2. Update `.env`: Change 5433 back to 5432
3. Update `docker-compose.yml`: Change `"5433:5432"` to `"5432:5432"`
4. Restart: `docker-compose down && docker-compose up -d`

### If Redis Connection Fails
```bash
docker-compose logs redis
```

### If Database Connection Fails
```bash
docker-compose logs postgres
```

## Next Steps

1. ✅ Test the API with Postman or Insomnia (collections are in the repo)
2. ✅ Submit 3-5 orders simultaneously to test concurrent processing
3. ✅ Record demo video showing:
   - Order submission
   - WebSocket status updates
   - DEX routing decisions in console
   - Multiple orders processing

Your Order Execution Engine is ready for testing and deployment! 🚀
