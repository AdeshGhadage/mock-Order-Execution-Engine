import { MockDexRouter } from '../dex-router';
import { DexProvider } from '../../types/order';

describe('MockDexRouter', () => {
  let router: MockDexRouter;

  beforeEach(() => {
    router = new MockDexRouter();
  });

  describe('getQuote', () => {
    it('should return a quote from Raydium', async () => {
      const quote = await router.getQuote(DexProvider.RAYDIUM, 'SOL', 'USDC', 100);
      
      expect(quote.provider).toBe(DexProvider.RAYDIUM);
      expect(quote.price).toBeGreaterThan(0);
      expect(quote.amountOut).toBeGreaterThan(0);
      expect(quote.fee).toBe(0.003);
      expect(quote.liquidity).toBeGreaterThan(0);
    });

    it('should return a quote from Meteora', async () => {
      const quote = await router.getQuote(DexProvider.METEORA, 'SOL', 'USDC', 100);
      
      expect(quote.provider).toBe(DexProvider.METEORA);
      expect(quote.price).toBeGreaterThan(0);
      expect(quote.amountOut).toBeGreaterThan(0);
      expect(quote.fee).toBe(0.002);
      expect(quote.liquidity).toBeGreaterThan(0);
    });

    it('should calculate amountOut correctly considering fees', async () => {
      const quote = await router.getQuote(DexProvider.RAYDIUM, 'SOL', 'USDC', 100);
      const expectedAmountOut = 100 * quote.price * (1 - quote.fee);
      
      expect(quote.amountOut).toBeCloseTo(expectedAmountOut, 2);
    });
  });

  describe('getBestQuote', () => {
    it('should return the best quote between Raydium and Meteora', async () => {
      const result = await router.getBestQuote('SOL', 'USDC', 100);
      
      expect(result.quote).toBeDefined();
      expect([DexProvider.RAYDIUM, DexProvider.METEORA]).toContain(result.provider);
      expect(result.quote.amountOut).toBeGreaterThan(0);
    });

    it('should compare quotes from both DEXs', async () => {
      const result = await router.getBestQuote('USDC', 'SOL', 1000);
      
      expect(result.provider).toBeDefined();
      expect(result.quote.provider).toBe(result.provider);
    });

    it('should handle different token pairs', async () => {
      const result1 = await router.getBestQuote('SOL', 'USDC', 100);
      const result2 = await router.getBestQuote('USDC', 'SOL', 100);
      
      expect(result1.quote).toBeDefined();
      expect(result2.quote).toBeDefined();
      // Prices should be inverse-related
      expect(result1.quote.price * result2.quote.price).toBeCloseTo(1, 1);
    });
  });

  describe('executeSwap', () => {
    it('should execute a swap and return transaction hash', async () => {
      const mockOrder = {
        id: 'test-order-1',
        userId: 'user-1',
        type: 'market' as any,
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amountIn: 100,
        status: 'pending' as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = await router.executeSwap(DexProvider.RAYDIUM, mockOrder);
      
      expect(result.txHash).toBeDefined();
      expect(result.txHash.length).toBe(64); // Hex string length
      expect(result.executedPrice).toBeGreaterThan(0);
      expect(result.amountOut).toBeGreaterThan(0);
    });

    it('should handle swap failures occasionally', async () => {
      const mockOrder = {
        id: 'test-order-2',
        userId: 'user-1',
        type: 'market' as any,
        tokenIn: 'SOL',
        tokenOut: 'USDC',
        amountIn: 100,
        status: 'pending' as any,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Try a few times - with 5% failure rate, 5 attempts should catch at least one success
      let successCount = 0;
      let failureCount = 0;
      
      for (let i = 0; i < 5; i++) {
        try {
          await router.executeSwap(DexProvider.METEORA, mockOrder);
          successCount++;
        } catch (error) {
          failureCount++;
          expect((error as Error).message).toContain('failed');
        }
      }
      
      // Should have at least some successful swaps (with 5% failure rate, we expect 4-5 successes)
      expect(successCount).toBeGreaterThan(0);
    }, 20000); // Increase timeout to 20 seconds (5 swaps * ~3s each)
  });
});
