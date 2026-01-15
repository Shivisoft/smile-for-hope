import express, { Response } from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import User from '../models/User.js';
import Submission from '../models/Submission.js';
import { detectSmile } from '../services/faceDetection.js';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Constants
const CREDITS_PER_SMILE = 10;
const MAX_SUBMISSIONS_PER_DAY = 2;
const MIN_HOURS_BETWEEN_SUBMISSIONS = 6;

// Submit a smile
router.post('/', authenticate, upload.single('image'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const userId = req.userId!;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check daily submission limit
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const userObjectId = new mongoose.Types.ObjectId(userId);
    
    const todaySubmissions = await Submission.find({
      userId: userObjectId,
      submittedAt: { $gte: today },
    }).sort({ submittedAt: -1 });

    if (todaySubmissions.length >= MAX_SUBMISSIONS_PER_DAY) {
      return res.status(429).json({
        error: 'Daily limit reached',
        message: `You can only submit ${MAX_SUBMISSIONS_PER_DAY} smiles per day`,
      });
    }

    // Check 6-hour gap
    if (todaySubmissions.length > 0) {
      const lastSubmission = todaySubmissions[0];
      const hoursSinceLastSubmission = 
        (Date.now() - lastSubmission.submittedAt.getTime()) / (1000 * 60 * 60);
      
      if (hoursSinceLastSubmission < MIN_HOURS_BETWEEN_SUBMISSIONS) {
        const remainingHours = MIN_HOURS_BETWEEN_SUBMISSIONS - hoursSinceLastSubmission;
        return res.status(429).json({
          error: 'Too soon',
          message: `Please wait ${remainingHours.toFixed(1)} more hours before submitting again`,
          remainingHours: Math.ceil(remainingHours * 60), // in minutes
        });
      }
    }

    // Detect smile
    const detectionResult = await detectSmile(req.file.buffer);

    if (!detectionResult.hasFace) {
      return res.status(400).json({
        error: 'No face detected',
        message: 'Please ensure your face is clearly visible in the image',
      });
    }

    if (!detectionResult.hasSmile) {
      return res.status(400).json({
        error: 'No smile detected',
        message: 'Please smile more clearly in the photo',
        smileScore: detectionResult.smileScore,
      });
    }

    // Create submission
    const submission = new Submission({
      userId: userObjectId,
      imageUrl: `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`,
      verified: true,
      smileScore: detectionResult.smileScore,
      creditsEarned: CREDITS_PER_SMILE,
    });

    await submission.save();

    // Update user credits and earnings
    user.credits += CREDITS_PER_SMILE;
    user.totalEarnings += CREDITS_PER_SMILE;

    // Update streak
    const todayDate = new Date().toDateString();
    const lastSmileDate = user.lastSmileDate?.toDateString();
    
    if (lastSmileDate === todayDate) {
      // Already submitted today, don't update streak
    } else if (lastSmileDate === new Date(Date.now() - 86400000).toDateString()) {
      // Submitted yesterday, continue streak
      user.currentStreak += 1;
    } else {
      // New streak
      if (user.currentStreak > user.longestStreak) {
        user.longestStreak = user.currentStreak;
      }
      user.currentStreak = 1;
    }

    user.lastSmileDate = new Date();
    await user.save();

    res.json({
      success: true,
      submission: {
        id: submission._id,
        smileScore: submission.smileScore,
        creditsEarned: submission.creditsEarned,
        submittedAt: submission.submittedAt,
      },
      user: {
        credits: user.credits,
        totalEarnings: user.totalEarnings,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
      },
    });
  } catch (error) {
    console.error('Submission error:', error);
    res.status(500).json({ error: 'Failed to process submission' });
  }
});

// Get user's submission history
router.get('/history', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const submissions = await Submission.find({ userId: userObjectId })
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-imageUrl'); // Don't send image data in list

    const total = await Submission.countDocuments({ userId: userObjectId });

    res.json({
      submissions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

export default router;
