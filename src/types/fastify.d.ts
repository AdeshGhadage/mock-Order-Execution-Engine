import { OrderExecutor } from '../services/order-executor';
import 'fastify';

declare module 'fastify' {
  interface FastifyInstance {
    orderExecutor: OrderExecutor;
  }
}


