# Quick Start Guide

## Prerequisites Check

- Node.js 18+ (includes native `fetch` API)
- Docker and Docker Compose (optional, for easy setup)
- PostgreSQL 14+ (if not using Docker)
- Redis 6+ (if not using Docker)

## 5-Minute Setup

### 1. Start Services with Docker

```bash
docker-compose up -d
```

This starts PostgreSQL and Redis automatically.

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Copy `.env.example` to `.env` (or create `.env` with the values from docker-compose):

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/order_engine
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 4. Run Migrations

```bash
npm run build
npm run migrate
```

### 5. Start Server

```bash
npm run dev
```

Server will start on `http://localhost:3000`

## Test the API

### Submit an Order

```bash
curl -X POST http://localhost:3000/api/orders/execute \
  -H "Content-Type: application/json" \
  -H "x-user-id: user-123" \
  -d '{
    "tokenIn": "SOL",
    "tokenOut": "USDC",
    "amountIn": 100
  }'
```

Save the `orderId` from the response.

### Connect WebSocket

```bash
tsx src/scripts/test-websocket.ts <orderId>
```

### Test Multiple Orders

```bash
tsx src/scripts/test-multiple-orders.ts
```

## Verify Everything Works

1. Check health: `curl http://localhost:3000/health`
2. Submit an order and get orderId
3. Connect WebSocket and watch status updates
4. Check order status: `curl http://localhost:3000/api/orders/<orderId>`

## Common Issues

**Port already in use:**
- Change `PORT` in `.env` or stop the conflicting service

**Database connection failed:**
- Ensure PostgreSQL is running: `docker-compose ps`
- Check `DATABASE_URL` in `.env`

**Redis connection failed:**
- Ensure Redis is running: `docker-compose ps`
- Check `REDIS_HOST` and `REDIS_PORT` in `.env`


