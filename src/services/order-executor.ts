import { Queue, Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import { Order, OrderStatus, OrderRequest, OrderStatusUpdate } from '../types/order';
import { MockDexRouter } from './dex-router';
import { v4 as uuidv4 } from 'uuid';
import { OrderRepository } from '../repositories/order-repository';

interface OrderJobData {
  orderId: string;
  orderRequest: OrderRequest;
  userId: string;
}

export class OrderExecutor {
  private queue: Queue;
  private worker: Worker;
  private dexRouter: MockDexRouter;
  private orderRepository: OrderRepository;
  private statusCallbacks: Map<string, (update: OrderStatusUpdate) => void> = new Map();

  constructor(redis: Redis, orderRepository: OrderRepository) {
    this.dexRouter = new MockDexRouter();
    this.orderRepository = orderRepository;

    // Initialize BullMQ queue
    this.queue = new Queue('order-execution', {
      connection: redis,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000, // Start with 2 seconds
        },
        removeOnComplete: {
          age: 3600, // Keep completed jobs for 1 hour
          count: 1000,
        },
        removeOnFail: {
          age: 86400, // Keep failed jobs for 24 hours
        },
      },
    });

    // Initialize worker with concurrency limit
    const maxConcurrent = parseInt(process.env.MAX_CONCURRENT_ORDERS || '10');
    this.worker = new Worker(
      'order-execution',
      async (job: Job<OrderJobData>) => {
        return await this.processOrder(job);
      },
      {
        connection: redis,
        concurrency: maxConcurrent,
        limiter: {
          max: parseInt(process.env.ORDERS_PER_MINUTE || '100'),
          duration: 60000, // 1 minute
        },
      }
    );

    // Handle job progress and completion
    this.worker.on('completed', (job: Job) => {
      console.log(`Order ${job.data.orderId} completed successfully`);
    });

    this.worker.on('failed', async (job: Job | undefined, error: Error) => {
      if (job) {
        console.error(`Order ${job.data.orderId} failed:`, error.message);
        await this.updateOrderStatus(job.data.orderId, OrderStatus.FAILED, {
          error: error.message,
        });
      }
    });
  }

  async submitOrder(orderRequest: OrderRequest, userId: string): Promise<string> {
    const orderId = uuidv4();
    
    // Create order in database
    const order: Order = {
      id: orderId,
      userId,
      type: 'market' as any, // Market order type
      tokenIn: orderRequest.tokenIn,
      tokenOut: orderRequest.tokenOut,
      amountIn: orderRequest.amountIn,
      status: OrderStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await this.orderRepository.create(order);

    // Add to queue
    await this.queue.add('execute-order', {
      orderId,
      orderRequest,
      userId,
    }, {
      jobId: orderId, // Use orderId as jobId for easy lookup
    });

    // Emit initial status
    await this.updateOrderStatus(orderId, OrderStatus.PENDING);

    return orderId;
  }

  private async processOrder(job: Job<OrderJobData>): Promise<void> {
    const { orderId, orderRequest } = job.data;

    try {
      // Step 1: Routing - Compare DEX prices
      await this.updateOrderStatus(orderId, OrderStatus.ROUTING);
      await job.updateProgress(25);

      const { quote, provider } = await this.dexRouter.getBestQuote(
        orderRequest.tokenIn,
        orderRequest.tokenOut,
        orderRequest.amountIn
      );

      console.log(`[Order ${orderId}] Routing decision: ${provider} selected with price ${quote.price.toFixed(6)}`);

      // Update order with selected DEX
      await this.orderRepository.update(orderId, {
        dexProvider: provider,
        amountOut: quote.amountOut,
      });

      // Step 2: Building transaction
      await this.updateOrderStatus(orderId, OrderStatus.BUILDING);
      await job.updateProgress(50);

      // Simulate transaction building delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Step 3: Submit transaction
      await this.updateOrderStatus(orderId, OrderStatus.SUBMITTED);
      await job.updateProgress(75);

      const order = await this.orderRepository.findById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      // Step 4: Execute swap
      const swapResult = await this.dexRouter.executeSwap(provider, order);

      // Step 5: Confirm transaction
      await this.updateOrderStatus(orderId, OrderStatus.CONFIRMED, {
        txHash: swapResult.txHash,
        executedPrice: swapResult.executedPrice,
        amountOut: swapResult.amountOut,
      });

      await this.orderRepository.update(orderId, {
        status: OrderStatus.CONFIRMED,
        txHash: swapResult.txHash,
        executedPrice: swapResult.executedPrice,
        amountOut: swapResult.amountOut,
      });

      await job.updateProgress(100);
    } catch (error: any) {
      console.error(`[Order ${orderId}] Error:`, error);
      
      // Update order status to failed
      await this.updateOrderStatus(orderId, OrderStatus.FAILED, {
        error: error.message || 'Unknown error occurred',
      });

      await this.orderRepository.update(orderId, {
        status: OrderStatus.FAILED,
        error: error.message || 'Unknown error occurred',
      });

      throw error; // Re-throw to trigger retry logic
    }
  }

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    additionalData?: {
      dexProvider?: any;
      txHash?: string;
      executedPrice?: number;
      amountOut?: number;
      error?: string;
    }
  ): Promise<void> {
    const update: OrderStatusUpdate = {
      orderId,
      status,
      timestamp: new Date(),
      ...additionalData,
    };

    // Notify WebSocket subscribers
    const callback = this.statusCallbacks.get(orderId);
    if (callback) {
      callback(update);
    }

    // Also broadcast to all listeners for this order
    // (in case multiple WebSocket connections are watching)
    this.statusCallbacks.forEach((cb, id) => {
      if (id === orderId) {
        cb(update);
      }
    });
  }

  subscribeToOrder(orderId: string, callback: (update: OrderStatusUpdate) => void): () => void {
    this.statusCallbacks.set(orderId, callback);
    
    // Return unsubscribe function
    return () => {
      this.statusCallbacks.delete(orderId);
    };
  }

  async getOrderStatus(orderId: string): Promise<Order | null> {
    return await this.orderRepository.findById(orderId);
  }

  async shutdown(): Promise<void> {
    await this.worker.close();
    await this.queue.close();
  }
}


