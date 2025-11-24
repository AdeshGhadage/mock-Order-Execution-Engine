import { DexProvider, DexQuote, SwapResult, Order } from './order';

export interface IDexRouter {
  getQuote(provider: DexProvider, tokenIn: string, tokenOut: string, amountIn: number): Promise<DexQuote>;
  executeSwap(provider: DexProvider, order: Order): Promise<SwapResult>;
  getBestQuote(tokenIn: string, tokenOut: string, amountIn: number): Promise<{ quote: DexQuote; provider: DexProvider }>;
}


