import { Pool } from 'pg';
import { Order, OrderStatus } from '../types/order';

export class OrderRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async create(order: Order): Promise<Order> {
    const query = `
      INSERT INTO orders (
        id, user_id, type, token_in, token_out, amount_in, 
        amount_out, status, dex_provider, tx_hash, executed_price, 
        error, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *
    `;

    const values = [
      order.id,
      order.userId,
      order.type,
      order.tokenIn,
      order.tokenOut,
      order.amountIn,
      order.amountOut || null,
      order.status,
      order.dexProvider || null,
      order.txHash || null,
      order.executedPrice || null,
      order.error || null,
      order.createdAt,
      order.updatedAt,
    ];

    const result = await this.pool.query(query, values);
    return this.mapRowToOrder(result.rows[0]);
  }

  async findById(id: string): Promise<Order | null> {
    const query = 'SELECT * FROM orders WHERE id = $1';
    const result = await this.pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToOrder(result.rows[0]);
  }

  async update(id: string, updates: Partial<Order>): Promise<Order | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (updates.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      values.push(updates.status);
    }
    if (updates.dexProvider !== undefined) {
      fields.push(`dex_provider = $${paramIndex++}`);
      values.push(updates.dexProvider);
    }
    if (updates.amountOut !== undefined) {
      fields.push(`amount_out = $${paramIndex++}`);
      values.push(updates.amountOut);
    }
    if (updates.txHash !== undefined) {
      fields.push(`tx_hash = $${paramIndex++}`);
      values.push(updates.txHash);
    }
    if (updates.executedPrice !== undefined) {
      fields.push(`executed_price = $${paramIndex++}`);
      values.push(updates.executedPrice);
    }
    if (updates.error !== undefined) {
      fields.push(`error = $${paramIndex++}`);
      values.push(updates.error);
    }

    fields.push(`updated_at = $${paramIndex++}`);
    values.push(new Date());

    values.push(id);

    const query = `
      UPDATE orders 
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToOrder(result.rows[0]);
  }

  async findByUserId(userId: string, limit: number = 50): Promise<Order[]> {
    const query = `
      SELECT * FROM orders 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2
    `;
    const result = await this.pool.query(query, [userId, limit]);
    return result.rows.map(row => this.mapRowToOrder(row));
  }

  private mapRowToOrder(row: any): Order {
    return {
      id: row.id,
      userId: row.user_id,
      type: row.type,
      tokenIn: row.token_in,
      tokenOut: row.token_out,
      amountIn: parseFloat(row.amount_in),
      amountOut: row.amount_out ? parseFloat(row.amount_out) : undefined,
      status: row.status as OrderStatus,
      dexProvider: row.dex_provider || undefined,
      txHash: row.tx_hash || undefined,
      executedPrice: row.executed_price ? parseFloat(row.executed_price) : undefined,
      error: row.error || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}


