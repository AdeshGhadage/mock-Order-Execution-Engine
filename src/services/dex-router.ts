import { DexProvider, DexQuote, SwapResult, Order } from '../types/order';
import { IDexRouter } from '../types/dex';

// Helper function to simulate network delay
const sleep = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms));

// Generate mock transaction hash
const generateMockTxHash = (): string => {
  return Array.from({ length: 64 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('');
};

export class MockDexRouter implements IDexRouter {
  private basePrices: Map<string, number> = new Map();

  constructor() {
    // Initialize base prices for common token pairs
    this.basePrices.set('SOL-USDC', 100);
    this.basePrices.set('USDC-SOL', 0.01);
    this.basePrices.set('SOL-USDT', 100);
    this.basePrices.set('USDT-SOL', 0.01);
  }

  private getBasePrice(tokenIn: string, tokenOut: string): number {
    const pair = `${tokenIn}-${tokenOut}`;
    const reversePair = `${tokenOut}-${tokenIn}`;
    
    if (this.basePrices.has(pair)) {
      return this.basePrices.get(pair)!;
    }
    if (this.basePrices.has(reversePair)) {
      return 1 / this.basePrices.get(reversePair)!;
    }
    // Default base price with some variance
    return 0.5 + Math.random() * 0.5;
  }

  async getQuote(provider: DexProvider, tokenIn: string, tokenOut: string, amountIn: number): Promise<DexQuote> {
    // Simulate network delay (200ms)
    await sleep(200);

    const basePrice = this.getBasePrice(tokenIn, tokenOut);
    
    // Different price ranges for each DEX to simulate real-world variance
    let price: number;
    let fee: number;
    let liquidity: number;

    if (provider === DexProvider.RAYDIUM) {
      // Raydium: 0.98 to 1.02 of base price, 0.3% fee
      price = basePrice * (0.98 + Math.random() * 0.04);
      fee = 0.003;
      liquidity = 500000 + Math.random() * 200000; // Higher liquidity
    } else {
      // Meteora: 0.97 to 1.02 of base price, 0.2% fee
      price = basePrice * (0.97 + Math.random() * 0.05);
      fee = 0.002;
      liquidity = 300000 + Math.random() * 150000; // Lower liquidity
    }

    const amountOut = amountIn * price * (1 - fee);

    return {
      provider,
      price,
      amountOut,
      fee,
      liquidity
    };
  }

  async executeSwap(provider: DexProvider, order: Order): Promise<SwapResult> {
    // Simulate 2-3 second execution time
    const executionTime = 2000 + Math.random() * 1000;
    await sleep(executionTime);

    // Simulate occasional failures (5% chance)
    if (Math.random() < 0.05) {
      throw new Error(`Swap execution failed on ${provider}: Network timeout`);
    }

    // Get the quote to determine executed price
    const quote = await this.getQuote(provider, order.tokenIn, order.tokenOut, order.amountIn);
    
    // Add small slippage (0.1% to 0.5%)
    const slippage = 0.001 + Math.random() * 0.004;
    const executedPrice = quote.price * (1 - slippage);
    const amountOut = order.amountIn * executedPrice * (1 - quote.fee);

    return {
      txHash: generateMockTxHash(),
      executedPrice,
      amountOut
    };
  }

  async getBestQuote(tokenIn: string, tokenOut: string, amountIn: number): Promise<{ quote: DexQuote; provider: DexProvider }> {
    // Fetch quotes from both DEXs in parallel
    const [raydiumQuote, meteoraQuote] = await Promise.all([
      this.getQuote(DexProvider.RAYDIUM, tokenIn, tokenOut, amountIn),
      this.getQuote(DexProvider.METEORA, tokenIn, tokenOut, amountIn)
    ]);

    // Compare quotes - prioritize better price, but also consider liquidity
    // Score = (amountOut * liquidity) / 1000000 to balance price and liquidity
    const raydiumScore = raydiumQuote.amountOut * (raydiumQuote.liquidity / 1000000);
    const meteoraScore = meteoraQuote.amountOut * (meteoraQuote.liquidity / 1000000);

    if (raydiumScore >= meteoraScore) {
      return { quote: raydiumQuote, provider: DexProvider.RAYDIUM };
    } else {
      return { quote: meteoraQuote, provider: DexProvider.METEORA };
    }
  }
}


