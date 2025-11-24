# 🚀 Eterna Lab Order Execution Engine

A high-performance order execution engine with DEX routing and real-time WebSocket status updates. This system processes market orders with automatic routing between Raydium and Meteora DEXs, providing optimal execution prices and live order tracking.

## 📚 Documentation

**All detailed documentation has been organized in the [`docs/`](./docs/) folder:**

- 🚀 **[Quick Start](./docs/QUICKSTART.md)** - Get running in 5 minutes
- 📖 **[Complete Setup Guide](./docs/STARTUP_GUIDE.md)** - Detailed installation instructions  
- 🎯 **[Project Overview](./docs/PROJECT_SUMMARY.md)** - Architecture and system design
- 🎬 **[Demo Guide](./docs/DEMO_GUIDE.md)** - Testing, demos, and presentations
- 🔧 **[Technical References](./docs/WEBSOCKET_FIX_SUMMARY.md)** - Implementation details

**👉 Start with the [Documentation Index](./docs/README.md) for guided learning paths.**

## ⚡ Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start services (PostgreSQL + Redis)
docker-compose up -d

# 3. Run database migration
npm run build && npm run migrate

# 4. Start the server
npm run dev

# 5. Test the demo
open websocket-demo.html
```

**Server runs at:** `http://localhost:3000`

**Need help?** See the [Quick Start Guide](./docs/QUICKSTART.md) for detailed instructions.

## 🏗️ Architecture

**Market Order Execution Engine** with microservices design:

- **API Layer** (Fastify) - HTTP/WebSocket endpoints
- **Order Executor** - Lifecycle management & queue processing  
- **DEX Router** - Price comparison (Raydium vs Meteora)
- **Queue System** (BullMQ) - Concurrent processing with rate limits
- **Database** (PostgreSQL) - Order persistence
- **Cache** (Redis) - Queue storage & active order tracking

## ✨ Features

- 🎯 **Market Order Execution** - Automatic DEX routing between Raydium & Meteora
- 📡 **Real-time WebSocket Updates** - Live status tracking (pending → routing → confirmed)
- ⚡ **High Performance** - 10 concurrent orders, 100 orders/minute rate limiting
- 🔄 **Resilient Processing** - Exponential backoff retry logic (3 attempts)
- 💰 **Best Price Routing** - Automatic price comparison and optimal DEX selection
- 🛡️ **Production Ready** - Comprehensive error handling, logging, and test coverage
- 🎬 **Demo Ready** - Beautiful HTML demo + Postman collection included

## 🎮 Try It Now

1. **HTML Demo**: `open websocket-demo.html` - Beautiful UI with live updates
2. **API Demo**: `curl http://localhost:3000/health` - Test the health endpoint
3. **WebSocket Demo**: Connect to live order updates via WebSocket
4. **Concurrent Demo**: `./demo-concurrent-orders.sh` - Process 5 orders simultaneously

**Full demo instructions:** [Demo Guide](./docs/DEMO_GUIDE.md)

Start Redis:

```bash
# Using Docker
docker run -d -p 6379:6379 redis:latest

# Or using local Redis
redis-server
```

### 5. Run Database Migrations

```bash
npm run build
npm run migrate
```

### 6. Build and Run

```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm run build
npm start
```

The server will start on `http://localhost:3000`

## 🧪 Testing & Development

```bash
# Run all tests
npm test

# Test coverage
npm run test:coverage

# Development mode
npm run dev
```

**API Collections:**
- 📮 **Postman**: Import `postman_collection.json`
- 🔧 **Insomnia**: Import `insomnia_collection.json`

## 📡 API Quick Reference

```bash
# Health check
curl http://localhost:3000/health

# Submit order  
curl -X POST http://localhost:3000/api/orders/execute \
  -H "Content-Type: application/json" \
  -H "x-user-id: demo-user" \
  -d '{"tokenIn": "SOL", "tokenOut": "USDC", "amountIn": 100}'

# WebSocket connection
ws://localhost:3000/api/orders/ws/{orderId}
```

**� Complete API documentation and examples:** [Project Summary](./docs/PROJECT_SUMMARY.md)

## 🏗️ Tech Stack

- **Backend**: Node.js, TypeScript, Fastify
- **Queue**: BullMQ (Redis-based)
- **Database**: PostgreSQL 
- **WebSockets**: Real-time order status updates
- **Testing**: Jest (10+ tests with full coverage)
- **DEX Integration**: Raydium & Meteora (mock implementation)

## 🤝 Contributing

1. **Fork** the repository
2. **Read** the [Project Summary](./docs/PROJECT_SUMMARY.md) to understand the architecture
3. **Follow** the [Startup Guide](./docs/STARTUP_GUIDE.md) for development setup
4. **Add tests** and ensure `npm test` passes
5. **Submit** a pull request

## 📞 Need Help?

- 📚 **Documentation**: [`/docs`](./docs/) folder has everything
- 🐛 **Issues**: Check troubleshooting in individual guides
- 🚀 **Quick Fix**: Try the [Quick Start Guide](./docs/QUICKSTART.md)

## 📄 License

MIT License - See LICENSE file for details

---

**🎯 Ready to get started?** → [Documentation Index](./docs/README.md)

