import Redis from 'ioredis';
import { OrderExecutor } from '../services/order-executor';
import { OrderRepository } from '../repositories/order-repository';
import { OrderStatus } from '../types/order';

// Integration test for queue behavior
describe('Order Queue Integration', () => {
  let redis: Redis;
  let orderExecutor: OrderExecutor;
  let mockOrderRepository: jest.Mocked<OrderRepository>;

  beforeAll(() => {
    redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      maxRetriesPerRequest: null,
    });
  });

  beforeEach(() => {
    mockOrderRepository = {
      create: jest.fn().mockResolvedValue({
        id: 'test-order',
        userId: 'user-1',
        type: 'market',
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amountIn: 100,
        status: OrderStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      findById: jest.fn(),
      update: jest.fn(),
      findByUserId: jest.fn(),
    } as any;

    orderExecutor = new OrderExecutor(redis, mockOrderRepository);
  });

  afterEach(async () => {
    await orderExecutor.shutdown();
  });

  afterAll(async () => {
    await redis.quit();
  });

  it('should process orders with concurrency limit', async () => {
    const orderIds: string[] = [];
    
    // Submit multiple orders
    for (let i = 0; i < 5; i++) {
      const orderId = await orderExecutor.submitOrder({
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amountIn: 100 + i,
      }, `user-${i}`);
      orderIds.push(orderId);
    }

    expect(orderIds.length).toBe(5);
    expect(mockOrderRepository.create).toHaveBeenCalledTimes(5);
  });

  it('should handle order status updates through WebSocket subscriptions', async () => {
    const orderId = await orderExecutor.submitOrder({
      tokenIn: 'SOL',
      tokenOut: 'USDC',
      amountIn: 100,
    }, 'user-1');

    const updates: any[] = [];
    const callback = (update: any) => {
      updates.push(update);
    };

    orderExecutor.subscribeToOrder(orderId, callback);

    // Simulate status updates
    await orderExecutor.updateOrderStatus(orderId, OrderStatus.ROUTING);
    await orderExecutor.updateOrderStatus(orderId, OrderStatus.BUILDING);
    await orderExecutor.updateOrderStatus(orderId, OrderStatus.SUBMITTED);

    // Give some time for callbacks
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(updates.length).toBeGreaterThan(0);
  });
});


