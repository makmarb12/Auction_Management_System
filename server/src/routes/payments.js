import { Router } from 'express';
import pool from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.post('/', authenticate, authorize(['BIDDER']), async (req, res) => {
  const simulationEnabled =
    process.env.NODE_ENV !== 'production' && process.env.PAYMENTS_MODE === 'simulated';
  if (!simulationEnabled) {
    return res.status(503).json({
      message: 'Payments are unavailable until a payment provider is configured',
    });
  }

  const { auction_id, amount, method } = req.body;
  if (!auction_id || !amount) return res.status(400).json({ message: 'auction_id and amount required' });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[auction]] = await conn.query(
      'SELECT id, current_price, winner_id, ends_at, status FROM auctions WHERE id = ? FOR UPDATE',
      [auction_id]
    );
    if (!auction) {
      await conn.rollback();
      return res.status(404).json({ message: 'Auction not found' });
    }
    if (auction.status !== 'CLOSED') {
      await conn.rollback();
      return res.status(400).json({ message: 'Auction has not ended' });
    }
    if (Number(auction.winner_id) !== Number(req.user.id)) {
      await conn.rollback();
      return res.status(403).json({ message: 'Only the auction winner can make this payment' });
    }

    const expectedAmount = Number(auction.current_price);
    if (Number(amount) !== expectedAmount) {
      await conn.rollback();
      return res.status(400).json({ message: `Payment amount must be ${expectedAmount.toFixed(2)}` });
    }

    await conn.query(
      `INSERT INTO payments
       (auction_id, bidder_id, amount, currency, payment_method, status)
       VALUES (?, ?, ?, 'USD', ?, 'COMPLETED')`,
      [auction_id, req.user.id, expectedAmount, method || 'SIMULATED']
    );
    await conn.query('UPDATE auctions SET status = ? WHERE id = ?', ['PAID', auction_id]);
    await conn.commit();

    return res.json({ ok: true, message: 'Payment recorded (simulated)' });
  } catch (e) {
    await conn.rollback();
    console.error('Payment error', e);
    return res.status(500).json({ message: 'Failed to process payment' });
  } finally {
    conn.release();
  }
});

export default router;
