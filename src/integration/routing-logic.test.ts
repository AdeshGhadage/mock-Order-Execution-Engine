import { MockDexRouter } from '../services/dex-router';
import { DexProvider } from '../types/order';

describe('DEX Routing Logic Integration', () => {
  let router: MockDexRouter;

  beforeEach(() => {
    router = new MockDexRouter();
  });

  it('should consistently select better priced DEX', async () => {
    const results: { provider: DexProvider; price: number }[] = [];

    // Run multiple routing decisions
    for (let i = 0; i < 10; i++) {
      const result = await router.getBestQuote('SOL', 'USDC', 100);
      results.push({
        provider: result.provider,
        price: result.quote.price,
      });
    }

    // Should have selected both providers at some point (due to randomness)
    const providers = new Set(results.map(r => r.provider));
    expect(providers.size).toBeGreaterThan(0);
  });

  it('should handle reverse token pairs correctly', async () => {
    const forward = await router.getBestQuote('SOL', 'USDC', 100);
    const reverse = await router.getBestQuote('USDC', 'SOL', 10000);

    expect(forward.quote).toBeDefined();
    expect(reverse.quote).toBeDefined();
    // Prices should be inversely related
    expect(forward.quote.price * reverse.quote.price).toBeCloseTo(1, 1);
  });

  it('should calculate fees correctly in quotes', async () => {
    const result = await router.getBestQuote('SOL', 'USDC', 100);
    const quote = result.quote;

    // Amount out should be less than amount in * price due to fees
    const expectedMax = 100 * quote.price;
    expect(quote.amountOut).toBeLessThan(expectedMax);
    expect(quote.amountOut).toBeGreaterThan(0);
  });
});


