import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import cors from '@fastify/cors';
import dotenv from 'dotenv';
import Redis from 'ioredis';
import { createDatabasePool } from './database/connection';
import { OrderRepository } from './repositories/order-repository';
import { OrderExecutor } from './services/order-executor';
import { orderRoutes } from './routes/orders';

dotenv.config();

async function buildApp() {
  const app = Fastify({
    logger: true,
  });

  // Register CORS support for browser requests
  await app.register(cors, {
    origin: true, // Allow all origins for development
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-user-id'],
  });

  // Register WebSocket support
  await app.register(websocket);

  // Initialize Redis connection
  const redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD || undefined,
    maxRetriesPerRequest: null, // Required for BullMQ
    retryStrategy: (times) => {
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
  });

  redis.on('error', (err) => {
    console.error('Redis connection error:', err);
  });

  // Initialize database
  const pool = createDatabasePool();
  const orderRepository = new OrderRepository(pool);

  // Initialize order executor
  const orderExecutor = new OrderExecutor(redis, orderRepository);

  // Make orderExecutor available to routes
  app.decorate('orderExecutor', orderExecutor);

  // Register routes
  await app.register(orderRoutes);

  // Health check endpoint
  app.get('/health', async (request, reply) => {
    console.log(request.headers);
    return reply.send({
      status: 'ok',
      timestamp: new Date().toISOString(),
      redis: redis.status === 'ready' ? 'connected' : 'disconnected',
    });
  });

  // Graceful shutdown
  const shutdown = async () => {
    console.log('Shutting down gracefully...');
    await orderExecutor.shutdown();
    await redis.quit();
    await pool.end();
    await app.close();
    process.exit(0);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  return app;
}

async function start() {
  try {
    const app = await buildApp();
    const port = parseInt(process.env.PORT || '3000');
    const host = process.env.HOST || '0.0.0.0';

    await app.listen({ port, host });
    console.log(`Server listening on http://${host}:${port}`);
  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
}

start();


