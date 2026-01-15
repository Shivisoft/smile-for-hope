import express, { Response } from 'express';
import mongoose from 'mongoose';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import User from '../models/User.js';
import Withdrawal from '../models/Withdrawal.js';

const router = express.Router();

const MIN_WITHDRAWAL_AMOUNT = 100; // Minimum credits needed to withdraw
const CREDITS_TO_MONEY_RATE = 0.01; // 1 credit = $0.01

// Request withdrawal
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { amount, paymentMethod, paymentDetails } = req.body;

    if (!amount || !paymentMethod || !paymentDetails) {
      return res.status(400).json({ 
        error: 'Amount, payment method, and payment details are required' 
      });
    }

    if (amount < MIN_WITHDRAWAL_AMOUNT) {
      return res.status(400).json({
        error: 'Insufficient credits',
        message: `Minimum withdrawal amount is ${MIN_WITHDRAWAL_AMOUNT} credits`,
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.credits < amount) {
      return res.status(400).json({
        error: 'Insufficient credits',
        message: `You only have ${user.credits} credits`,
      });
    }

    // Check for pending withdrawals
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const pendingWithdrawal = await Withdrawal.findOne({
      userId: userObjectId,
      status: 'pending',
    });

    if (pendingWithdrawal) {
      return res.status(400).json({
        error: 'Pending withdrawal exists',
        message: 'You already have a pending withdrawal request',
      });
    }

    // Create withdrawal request
    const withdrawal = new Withdrawal({
      userId: userObjectId,
      amount,
      paymentMethod,
      paymentDetails,
    });

    await withdrawal.save();

    // Deduct credits (they'll be refunded if rejected)
    user.credits -= amount;
    await user.save();

    res.json({
      success: true,
      withdrawal: {
        id: withdrawal._id,
        amount,
        moneyAmount: amount * CREDITS_TO_MONEY_RATE,
        status: withdrawal.status,
        requestedAt: withdrawal.requestedAt,
      },
      remainingCredits: user.credits,
    });
  } catch (error) {
    console.error('Withdrawal error:', error);
    res.status(500).json({ error: 'Failed to process withdrawal request' });
  }
});

// Get withdrawal history
router.get('/history', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const userObjectId = new mongoose.Types.ObjectId(userId);
    
    const withdrawals = await Withdrawal.find({ userId: userObjectId })
      .sort({ requestedAt: -1 });

    res.json({
      withdrawals: withdrawals.map(w => ({
        id: w._id,
        amount: w.amount,
        moneyAmount: w.amount * CREDITS_TO_MONEY_RATE,
        status: w.status,
        paymentMethod: w.paymentMethod,
        requestedAt: w.requestedAt,
        processedAt: w.processedAt,
      })),
    });
  } catch (error) {
    console.error('Withdrawal history error:', error);
    res.status(500).json({ error: 'Failed to fetch withdrawal history' });
  }
});

export default router;
