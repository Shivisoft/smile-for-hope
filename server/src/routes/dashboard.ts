import express, { Response } from 'express';
import mongoose from 'mongoose';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import User from '../models/User.js';
import Submission from '../models/Submission.js';

const router = express.Router();

// Get dashboard data
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);

    // Get recent submissions
    const recentSubmissions = await Submission.find({ userId: userObjectId })
      .sort({ submittedAt: -1 })
      .limit(10)
      .select('-imageUrl');

    // Get statistics
    const totalSubmissions = await Submission.countDocuments({ userId: userObjectId });
    const verifiedSubmissions = await Submission.countDocuments({ 
      userId: userObjectId, 
      verified: true 
    });

    // Get submissions by date for chart (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const submissionsByDate = await Submission.aggregate([
      {
        $match: {
          userId: userObjectId,
          submittedAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$submittedAt' },
          },
          count: { $sum: 1 },
          credits: { $sum: '$creditsEarned' },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    res.json({
      user: {
        credits: user.credits,
        totalEarnings: user.totalEarnings,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
      },
      statistics: {
        totalSubmissions,
        verifiedSubmissions,
        successRate: totalSubmissions > 0 
          ? (verifiedSubmissions / totalSubmissions) * 100 
          : 0,
      },
      recentSubmissions,
      chartData: submissionsByDate,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

export default router;
