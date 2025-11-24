/**
 * Simple WebSocket test client for testing order status updates
 * Usage: tsx src/scripts/test-websocket.ts <orderId>
 */

import WebSocket from 'ws';

const orderId = process.argv[2];

if (!orderId) {
  console.error('Usage: tsx src/scripts/test-websocket.ts <orderId>');
  process.exit(1);
}

const ws = new WebSocket(`ws://localhost:3000/api/orders/ws/${orderId}`);

ws.on('open', () => {
  console.log(`Connected to WebSocket for order: ${orderId}`);
});

ws.on('message', (data: Buffer) => {
  const message = JSON.parse(data.toString());
  console.log('Received update:', JSON.stringify(message, null, 2));
});

ws.on('error', (error) => {
  console.error('WebSocket error:', error);
});

ws.on('close', (code, reason) => {
  console.log(`Connection closed: ${code} - ${reason.toString()}`);
  process.exit(0);
});

// Keep process alive
process.on('SIGINT', () => {
  ws.close();
  process.exit(0);
});


