import { OrderRepository } from '../order-repository';
import { Pool } from 'pg';
import { Order, OrderStatus } from '../../types/order';

// Mock pg Pool
jest.mock('pg');

describe('OrderRepository', () => {
  let repository: OrderRepository;
  let mockPool: jest.Mocked<Pool>;

  beforeEach(() => {
    mockPool = {
      query: jest.fn(),
    } as unknown as jest.Mocked<Pool>;

    repository = new OrderRepository(mockPool);
  });

  describe('create', () => {
    it('should create a new order', async () => {
      const order: Order = {
        id: 'test-order-1',
        userId: 'user-1',
        type: 'market' as any,
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amountIn: 100,
        status: OrderStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockRow = {
        id: order.id,
        user_id: order.userId,
        type: order.type,
        token_in: order.tokenIn,
        token_out: order.tokenOut,
        amount_in: order.amountIn.toString(),
        amount_out: null,
        status: order.status,
        dex_provider: null,
        tx_hash: null,
        executed_price: null,
        error: null,
        created_at: order.createdAt,
        updated_at: order.updatedAt,
      };

      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [mockRow] });

      const result = await repository.create(order);

      expect(result).toBeDefined();
      expect(result.id).toBe(order.id);
      expect(mockPool.query).toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should find an order by id', async () => {
      const mockRow = {
        id: 'test-order-1',
        user_id: 'user-1',
        type: 'market',
        token_in: 'SOL',
        token_out: 'USDC',
        amount_in: '100',
        amount_out: null,
        status: 'pending',
        dex_provider: null,
        tx_hash: null,
        executed_price: null,
        error: null,
        created_at: new Date(),
        updated_at: new Date(),
      };

      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [mockRow] });

      const result = await repository.findById('test-order-1');

      expect(result).toBeDefined();
      expect(result?.id).toBe('test-order-1');
    });

    it('should return null if order not found', async () => {
      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [] });

      const result = await repository.findById('non-existent');

      expect(result).toBeNull();
    });
  });

  describe('update', () => {
    it('should update order status', async () => {
      const mockRow = {
        id: 'test-order-1',
        user_id: 'user-1',
        type: 'market',
        token_in: 'SOL',
        token_out: 'USDC',
        amount_in: '100',
        amount_out: '9500',
        status: 'confirmed',
        dex_provider: 'raydium',
        tx_hash: 'abc123',
        executed_price: '95',
        error: null,
        created_at: new Date(),
        updated_at: new Date(),
      };

      (mockPool.query as jest.Mock).mockResolvedValue({ rows: [mockRow] });

      const result = await repository.update('test-order-1', {
        status: OrderStatus.CONFIRMED,
        txHash: 'abc123',
      });

      expect(result).toBeDefined();
      expect(result?.status).toBe(OrderStatus.CONFIRMED);
      expect(mockPool.query).toHaveBeenCalled();
    });
  });
});


