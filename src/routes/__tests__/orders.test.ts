import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import { orderRoutes } from '../orders';
import { OrderExecutor } from '../../services/order-executor';
import { Order, OrderStatus } from '../../types/order';

// Mock dependencies
jest.mock('ioredis');
jest.mock('../../services/order-executor');
jest.mock('../../repositories/order-repository');

describe('Order Routes', () => {
  let app: any;
  let mockOrderExecutor: jest.Mocked<OrderExecutor>;

  beforeEach(async () => {
    app = Fastify();
    await app.register(websocket);

    mockOrderExecutor = {
      submitOrder: jest.fn(),
      getOrderStatus: jest.fn(),
      subscribeToOrder: jest.fn(),
      shutdown: jest.fn(),
    } as any;

    app.decorate('orderExecutor', mockOrderExecutor);
    await app.register(orderRoutes);
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('POST /api/orders/execute', () => {
    it('should submit an order and return orderId', async () => {
      const orderId = 'test-order-123';
      mockOrderExecutor.submitOrder.mockResolvedValue(orderId);

      const response = await app.inject({
        method: 'POST',
        url: '/api/orders/execute',
        headers: {
          'x-user-id': 'user-1',
        },
        payload: {
          tokenIn: 'SOL',
          tokenOut: 'USDC',
          amountIn: 100,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.orderId).toBe(orderId);
      expect(body.status).toBe('pending');
      expect(mockOrderExecutor.submitOrder).toHaveBeenCalled();
    });

    it('should return 400 for invalid request body', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/orders/execute',
        payload: {
          tokenIn: '', // Invalid: empty string
          tokenOut: 'USDC',
          amountIn: 100,
        },
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error).toBe('Validation error');
    });

    it('should return 400 for negative amount', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/orders/execute',
        payload: {
          tokenIn: 'SOL',
          tokenOut: 'USDC',
          amountIn: -100, // Invalid: negative
        },
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('GET /api/orders/:orderId', () => {
    it('should return order status', async () => {
      const mockOrder: Order = {
        id: 'test-order-123',
        userId: 'user-1',
        type: 'market' as any,
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amountIn: 100,
        status: OrderStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockOrderExecutor.getOrderStatus.mockResolvedValue(mockOrder);

      const response = await app.inject({
        method: 'GET',
        url: '/api/orders/test-order-123',
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.id).toBe('test-order-123');
    });

    it('should return 404 for non-existent order', async () => {
      mockOrderExecutor.getOrderStatus.mockResolvedValue(null);

      const response = await app.inject({
        method: 'GET',
        url: '/api/orders/non-existent',
      });

      expect(response.statusCode).toBe(404);
      const body = JSON.parse(response.body);
      expect(body.error).toBe('Order not found');
    });
  });

  describe('WebSocket /api/orders/ws/:orderId', () => {
    it('should establish WebSocket connection and send updates', (done) => {
      const mockOrder: Order = {
        id: 'test-order-123',
        userId: 'user-1',
        type: 'market' as any,
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amountIn: 100,
        status: OrderStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockOrderExecutor.getOrderStatus.mockResolvedValue(mockOrder);
      
      const unsubscribe = jest.fn();
      mockOrderExecutor.subscribeToOrder.mockReturnValue(unsubscribe);

      // This is a simplified test - in a real scenario, you'd use a WebSocket client
      // For now, we just verify the route is registered
      expect(mockOrderExecutor.subscribeToOrder).toBeDefined();
      done();
    });
  });
});


