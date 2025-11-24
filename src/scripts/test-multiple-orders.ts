/**
 * Test script to submit multiple orders simultaneously
 * Usage: tsx src/scripts/test-multiple-orders.ts
 */

import WebSocket from 'ws';

const BASE_URL = process.env.API_URL || 'http://localhost:3000';
const WS_URL = BASE_URL.replace('http', 'ws');

async function submitOrder(tokenIn: string, tokenOut: string, amountIn: number): Promise<string> {
  const response = await fetch(`${BASE_URL}/api/orders/execute`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': 'test-user',
    },
    body: JSON.stringify({
      tokenIn,
      tokenOut,
      amountIn,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to submit order: ${response.statusText}`);
  }

  const data = await response.json() as { orderId: string };
  return data.orderId;
}

async function connectWebSocket(orderId: string, orderNum: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`${WS_URL}/api/orders/ws/${orderId}`);

    ws.on('open', () => {
      console.log(`[Order ${orderNum}] WebSocket connected for order: ${orderId}`);
    });

    ws.on('message', (data: Buffer) => {
      const message = JSON.parse(data.toString());
      console.log(`[Order ${orderNum}] Status update:`, message.status);
      
      if (message.status === 'confirmed' || message.status === 'failed') {
        console.log(`[Order ${orderNum}] Final status:`, JSON.stringify(message, null, 2));
        ws.close();
        resolve();
      }
    });

    ws.on('error', (error) => {
      console.error(`[Order ${orderNum}] WebSocket error:`, error);
      reject(error);
    });

    ws.on('close', () => {
      console.log(`[Order ${orderNum}] WebSocket closed`);
    });
  });
}

async function main() {
  console.log('Submitting 5 orders simultaneously...\n');

  const orders = [
    { tokenIn: 'SOL', tokenOut: 'USDC', amountIn: 100 },
    { tokenIn: 'SOL', tokenOut: 'USDC', amountIn: 200 },
    { tokenIn: 'USDC', tokenOut: 'SOL', amountIn: 10000 },
    { tokenIn: 'SOL', tokenOut: 'USDT', amountIn: 150 },
    { tokenIn: 'USDT', tokenOut: 'SOL', amountIn: 15000 },
  ];

  try {
    // Submit all orders
    const orderIds = await Promise.all(
      orders.map((order, index) => {
        console.log(`Submitting order ${index + 1}...`);
        return submitOrder(order.tokenIn, order.tokenOut, order.amountIn);
      })
    );

    console.log('\nAll orders submitted. Connecting to WebSocket for updates...\n');

    // Connect WebSocket for each order
    await Promise.all(
      orderIds.map((orderId, index) => connectWebSocket(orderId, index + 1))
    );

    console.log('\nAll orders processed!');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();


