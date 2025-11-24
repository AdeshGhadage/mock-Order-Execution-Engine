import { OrderExecutor } from '../order-executor';
import { OrderRepository } from '../../repositories/order-repository';
import { OrderStatus, OrderRequest } from '../../types/order';
import Redis from 'ioredis';

// Mock dependencies
jest.mock('ioredis');
jest.mock('../../repositories/order-repository');
jest.mock('../../database/connection');
jest.mock('bullmq', () => {
  const mockQueue = {
    add: jest.fn().mockResolvedValue({}),
    close: jest.fn().mockResolvedValue(undefined),
  };
  const mockWorker = {
    on: jest.fn(),
    close: jest.fn().mockResolvedValue(undefined),
  };
  return {
    Queue: jest.fn(() => mockQueue),
    Worker: jest.fn(() => mockWorker),
  };
});

describe('OrderExecutor', () => {
  let orderExecutor: OrderExecutor;
  let mockRedis: jest.Mocked<Redis>;
  let mockOrderRepository: jest.Mocked<OrderRepository>;

  beforeEach(() => {
    // Create a properly mocked Redis instance
    mockRedis = {
      status: 'ready',
      quit: jest.fn().mockResolvedValue('OK'),
      on: jest.fn(),
    } as unknown as jest.Mocked<Redis>;
    
    mockOrderRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      findByUserId: jest.fn(),
    } as any;

    orderExecutor = new OrderExecutor(mockRedis, mockOrderRepository);
  });

  afterEach(async () => {
    await orderExecutor.shutdown();
  });

  describe('submitOrder', () => {
    it('should create an order and add it to the queue', async () => {
      const orderRequest: OrderRequest = {
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amountIn: 100,
      };

      const mockOrder = {
        id: 'test-order-id',
        userId: 'user-1',
        type: 'market' as any,
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amountIn: 100,
        status: OrderStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockOrderRepository.create.mockResolvedValue(mockOrder);

      const orderId = await orderExecutor.submitOrder(orderRequest, 'user-1');

      expect(orderId).toBeDefined();
      expect(mockOrderRepository.create).toHaveBeenCalled();
    });
  });

  describe('getOrderStatus', () => {
    it('should retrieve order status from repository', async () => {
      const mockOrder = {
        id: 'test-order-id',
        userId: 'user-1',
        type: 'market' as any,
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amountIn: 100,
        status: OrderStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockOrderRepository.findById.mockResolvedValue(mockOrder);

      const order = await orderExecutor.getOrderStatus('test-order-id');

      expect(order).toEqual(mockOrder);
      expect(mockOrderRepository.findById).toHaveBeenCalledWith('test-order-id');
    });

    it('should return null if order not found', async () => {
      mockOrderRepository.findById.mockResolvedValue(null);

      const order = await orderExecutor.getOrderStatus('non-existent-id');

      expect(order).toBeNull();
    });
  });

  describe('subscribeToOrder', () => {
    it('should register a callback for order updates', () => {
      const callback = jest.fn();
      const unsubscribe = orderExecutor.subscribeToOrder('test-order-id', callback);

      expect(unsubscribe).toBeDefined();
      expect(typeof unsubscribe).toBe('function');
    });

    it('should call callback when order status is updated', async () => {
      const callback = jest.fn();
      orderExecutor.subscribeToOrder('test-order-id', callback);

      await orderExecutor.updateOrderStatus('test-order-id', OrderStatus.ROUTING);

      expect(callback).toHaveBeenCalledWith(
        expect.objectContaining({
          orderId: 'test-order-id',
          status: OrderStatus.ROUTING,
        })
      );
    });

    it('should allow unsubscribing from updates', async () => {
      const callback = jest.fn();
      const unsubscribe = orderExecutor.subscribeToOrder('test-order-id', callback);

      unsubscribe();
      await orderExecutor.updateOrderStatus('test-order-id', OrderStatus.ROUTING);

      // Callback should not be called after unsubscribe
      expect(callback).not.toHaveBeenCalled();
    });
  });
});


