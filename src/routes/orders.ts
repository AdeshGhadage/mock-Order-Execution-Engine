import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { OrderExecutor } from '../services/order-executor';

const orderRequestSchema = z.object({
  tokenIn: z.string().min(1),
  tokenOut: z.string().min(1),
  amountIn: z.number().positive(),
  slippageTolerance: z.number().min(0).max(1).optional(),
});

export async function orderRoutes(fastify: FastifyInstance) {
  const orderExecutor = fastify.orderExecutor as OrderExecutor;

  // POST /api/orders/execute - Submit order and return orderId
  // Client can then connect to WebSocket endpoint for live updates
  fastify.post('/api/orders/execute', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = orderRequestSchema.parse(request.body);
      const userId = (request.headers['x-user-id'] as string) || 'anonymous';

      console.log(`\n📥 New order request from user: ${userId}`);
      console.log(`   ${body.amountIn} ${body.tokenIn} → ${body.tokenOut}`);
      console.log(`   Slippage: ${((body.slippageTolerance || 0.01) * 100).toFixed(2)}%`);

      const orderId = await orderExecutor.submitOrder(body, userId);

      console.log(`✅ Order submitted successfully: ${orderId}`);
      console.log(`   WebSocket URL: ws://localhost:3000/api/orders/ws/${orderId}\n`);

      return reply.send({
        orderId,
        status: 'pending',
        message: 'Order submitted successfully. Connect to WebSocket for live updates.',
        wsUrl: `/api/orders/ws/${orderId}`,
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        console.log('❌ Validation error:', error.errors);
        return reply.code(400).send({
          error: 'Validation error',
          details: error.errors,
        });
      }
      
      console.error('❌ Failed to submit order:', error.message);
      return reply.code(500).send({
        error: 'Failed to submit order',
        message: error.message,
      });
    }
  });

  // WebSocket endpoint for order status updates
  fastify.get('/api/orders/ws/:orderId', { websocket: true }, (socket, req) => {
    const params = req.params as { orderId?: string };
    const orderId = params.orderId;
    
    console.log(`\n🔌 WebSocket connection request for order: ${orderId}`);
    
    if (!orderId) {
      console.log('❌ WebSocket connection rejected: No order ID provided');
      socket.close(1008, 'Order ID required');
      return;
    }

    console.log(`✅ WebSocket connected for order: ${orderId}`);

    // Subscribe to order updates
    const unsubscribe = orderExecutor.subscribeToOrder(orderId, (update) => {
      console.log(`📤 Sending WebSocket update for order ${orderId}:`, {
        status: update.status,
        dexProvider: update.dexProvider,
        txHash: update.txHash ? `${update.txHash.substring(0, 10)}...` : undefined
      });
      socket.send(JSON.stringify(update));
    });

    // Send initial status
    orderExecutor.getOrderStatus(orderId).then(order => {
      if (order) {
        console.log(`📊 Sending initial status for order ${orderId}: ${order.status}`);
        socket.send(JSON.stringify({
          orderId: order.id,
          status: order.status,
          timestamp: new Date(),
        }));
      } else {
        console.log(`⚠️  Order ${orderId} not found`);
        socket.send(JSON.stringify({
          orderId,
          status: 'not_found',
          error: 'Order not found',
          timestamp: new Date(),
        }));
      }
    }).catch((error: Error) => {
      console.error(`❌ Error fetching order status for ${orderId}:`, error.message);
      socket.send(JSON.stringify({
        orderId,
        status: 'error',
        error: error.message,
        timestamp: new Date(),
      }));
    });

    // Handle connection close
    socket.on('close', () => {
      console.log(`🔌 WebSocket disconnected for order: ${orderId}`);
      unsubscribe();
    });

    // Handle errors
    socket.on('error', (error: Error) => {
      console.error(`❌ WebSocket error for order ${orderId}:`, error.message);
      unsubscribe();
    });
  });

  // GET /api/orders/:orderId - Get order status
  fastify.get('/api/orders/:orderId', async (request: FastifyRequest, reply: FastifyReply) => {
    const { orderId } = request.params as { orderId: string };
    
    const order = await orderExecutor.getOrderStatus(orderId);
    
    if (!order) {
      return reply.code(404).send({
        error: 'Order not found',
      });
    }

    return reply.send(order);
  });

  // GET /api/orders - Get user's orders
  fastify.get('/api/orders', async (request: FastifyRequest, reply: FastifyReply) => {
    const userId = (request.headers['x-user-id'] as string) || 'anonymous';
    const limit = parseInt((request.query as any)?.limit || '50');

    // This would require adding a method to orderExecutor
    // For now, return a message
    return reply.send({
      message: 'Use order repository directly for this endpoint',
      userId,
      limit,
    });
  });
}


