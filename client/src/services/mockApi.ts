// Mock API service using localStorage for frontend-only version

interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  credits: number;
  totalEarnings: number;
  currentStreak: number;
  longestStreak: number;
}

interface Submission {
  id: string;
  userId: string;
  imageUrl: string;
  verified: boolean;
  smileScore: number;
  creditsEarned: number;
  submittedAt: Date;
}

interface Withdrawal {
  id: string;
  userId: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  paymentMethod: string;
  paymentDetails: string;
  requestedAt: Date;
  processedAt?: Date;
}

const STORAGE_KEYS = {
  USERS: 'smileforhope_users',
  SUBMISSIONS: 'smileforhope_submissions',
  WITHDRAWALS: 'smileforhope_withdrawals',
  CURRENT_USER: 'smileforhope_current_user',
};

// Helper functions
function getStorageItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setStorageItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

// Initialize storage
function initStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    setStorageItem(STORAGE_KEYS.USERS, []);
  }
  if (!localStorage.getItem(STORAGE_KEYS.SUBMISSIONS)) {
    setStorageItem(STORAGE_KEYS.SUBMISSIONS, []);
  }
  if (!localStorage.getItem(STORAGE_KEYS.WITHDRAWALS)) {
    setStorageItem(STORAGE_KEYS.WITHDRAWALS, []);
  }
}

initStorage();

// Mock face detection - simple check
function detectSmileInImage(imageFile: File): Promise<{ hasFace: boolean; hasSmile: boolean; smileScore: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(imageFile);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      // Simple mock detection - in real app, this would use face-api.js
      // For demo, we'll assume a smile is detected
      setTimeout(() => {
        resolve({
          hasFace: true,
          hasSmile: true,
          smileScore: 0.75 + Math.random() * 0.2, // Random between 0.75-0.95
        });
      }, 1000); // Simulate processing time
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({
        hasFace: false,
        hasSmile: false,
        smileScore: 0,
      });
    };
    
    img.src = url;
  });
}

export const mockAuthService = {
  loginWithGoogle: async (token: string): Promise<{ token: string; user: User }> => {
    // Mock Google token verification
    // In a real app, you'd verify this with Google's API
    // For demo, we'll create a mock user from the token
    
    // Decode basic info (this is simplified - real implementation would verify with Google)
    const mockUserData = {
      email: `user${Date.now()}@example.com`,
      name: 'Demo User',
      picture: undefined,
    };

    const users: User[] = getStorageItem(STORAGE_KEYS.USERS, []);
    let user = users.find(u => u.email === mockUserData.email);

    if (!user) {
      user = {
        id: `user_${Date.now()}`,
        email: mockUserData.email,
        name: mockUserData.name,
        picture: mockUserData.picture,
        credits: 0,
        totalEarnings: 0,
        currentStreak: 0,
        longestStreak: 0,
      };
      users.push(user);
      setStorageItem(STORAGE_KEYS.USERS, users);
    }

    // Store current user
    setStorageItem(STORAGE_KEYS.CURRENT_USER, user.id);

    return {
      token: `mock_token_${user.id}`,
      user,
    };
  },

  getMe: async (): Promise<User> => {
    const userId = getStorageItem(STORAGE_KEYS.CURRENT_USER, '');
    const users: User[] = getStorageItem(STORAGE_KEYS.USERS, []);
    const user = users.find(u => u.id === userId);

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  },
};

const CREDITS_PER_SMILE = 10;
const MAX_SUBMISSIONS_PER_DAY = 2;
const MIN_HOURS_BETWEEN_SUBMISSIONS = 6;

export const mockSubmissionService = {
  submitSmile: async (imageFile: File): Promise<any> => {
    const userId = getStorageItem(STORAGE_KEYS.CURRENT_USER, '');
    if (!userId) {
      throw new Error('Not authenticated');
    }

    const users: User[] = getStorageItem(STORAGE_KEYS.USERS, []);
    const user = users.find(u => u.id === userId);
    if (!user) {
      throw new Error('User not found');
    }

    const submissions: Submission[] = getStorageItem(STORAGE_KEYS.SUBMISSIONS, []);

    // Check daily limit
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todaySubmissions = submissions
      .filter(s => s.userId === userId && new Date(s.submittedAt) >= today)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

    if (todaySubmissions.length >= MAX_SUBMISSIONS_PER_DAY) {
      throw {
        response: {
          data: {
            error: 'Daily limit reached',
            message: `You can only submit ${MAX_SUBMISSIONS_PER_DAY} smiles per day`,
          },
        },
      };
    }

    // Check 6-hour gap
    if (todaySubmissions.length > 0) {
      const lastSubmission = todaySubmissions[0];
      const hoursSinceLastSubmission = 
        (Date.now() - new Date(lastSubmission.submittedAt).getTime()) / (1000 * 60 * 60);
      
      if (hoursSinceLastSubmission < MIN_HOURS_BETWEEN_SUBMISSIONS) {
        const remainingHours = MIN_HOURS_BETWEEN_SUBMISSIONS - hoursSinceLastSubmission;
        throw {
          response: {
            data: {
              error: 'Too soon',
              message: `Please wait ${remainingHours.toFixed(1)} more hours before submitting again`,
              remainingHours: Math.ceil(remainingHours * 60),
            },
          },
        };
      }
    }

    // Detect smile
    const detectionResult = await detectSmileInImage(imageFile);

    if (!detectionResult.hasFace) {
      throw {
        response: {
          data: {
            error: 'No face detected',
            message: 'Please ensure your face is clearly visible in the image',
          },
        },
      };
    }

    if (!detectionResult.hasSmile) {
      throw {
        response: {
          data: {
            error: 'No smile detected',
            message: 'Please smile more clearly in the photo',
            smileScore: detectionResult.smileScore,
          },
        },
      };
    }

    // Convert image to base64
    const imageUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(imageFile);
    });

    // Create submission
    const submission: Submission = {
      id: `sub_${Date.now()}`,
      userId,
      imageUrl,
      verified: true,
      smileScore: detectionResult.smileScore,
      creditsEarned: CREDITS_PER_SMILE,
      submittedAt: new Date(),
    };

    submissions.push(submission);
    setStorageItem(STORAGE_KEYS.SUBMISSIONS, submissions);

    // Update user
    user.credits += CREDITS_PER_SMILE;
    user.totalEarnings += CREDITS_PER_SMILE;

    // Update streak
    const todayDate = new Date().toDateString();
    const lastSmileDate = user.lastSmileDate ? new Date(user.lastSmileDate).toDateString() : null;
    
    if (lastSmileDate === todayDate) {
      // Already submitted today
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

    (user as any).lastSmileDate = new Date();
    
    const userIndex = users.findIndex(u => u.id === userId);
    users[userIndex] = user;
    setStorageItem(STORAGE_KEYS.USERS, users);

    return {
      success: true,
      submission: {
        id: submission.id,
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
    };
  },

  getHistory: async (page = 1, limit = 20): Promise<any> => {
    const userId = getStorageItem(STORAGE_KEYS.CURRENT_USER, '');
    const submissions: Submission[] = getStorageItem(STORAGE_KEYS.SUBMISSIONS, []);
    
    const userSubmissions = submissions
      .filter(s => s.userId === userId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

    const skip = (page - 1) * limit;
    const paginated = userSubmissions.slice(skip, skip + limit);

    return {
      submissions: paginated,
      pagination: {
        page,
        limit,
        total: userSubmissions.length,
        pages: Math.ceil(userSubmissions.length / limit),
      },
    };
  },
};

export const mockDashboardService = {
  getDashboard: async (): Promise<any> => {
    const userId = getStorageItem(STORAGE_KEYS.CURRENT_USER, '');
    const users: User[] = getStorageItem(STORAGE_KEYS.USERS, []);
    const submissions: Submission[] = getStorageItem(STORAGE_KEYS.SUBMISSIONS, []);

    const user = users.find(u => u.id === userId);
    if (!user) {
      throw new Error('User not found');
    }

    const userSubmissions = submissions.filter(s => s.userId === userId);
    const recentSubmissions = userSubmissions
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
      .slice(0, 10)
      .map(s => ({
        _id: s.id,
        smileScore: s.smileScore,
        creditsEarned: s.creditsEarned,
        submittedAt: s.submittedAt,
        verified: s.verified,
      }));

    const totalSubmissions = userSubmissions.length;
    const verifiedSubmissions = userSubmissions.filter(s => s.verified).length;

    // Get submissions by date (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const submissionsByDate = userSubmissions
      .filter(s => new Date(s.submittedAt) >= thirtyDaysAgo)
      .reduce((acc, s) => {
        const date = new Date(s.submittedAt).toISOString().split('T')[0];
        if (!acc[date]) {
          acc[date] = { count: 0, credits: 0 };
        }
        acc[date].count += 1;
        acc[date].credits += s.creditsEarned;
        return acc;
      }, {} as Record<string, { count: number; credits: number }>);

    const chartData = Object.entries(submissionsByDate)
      .map(([date, data]) => ({
        _id: date,
        count: data.count,
        credits: data.credits,
      }))
      .sort((a, b) => a._id.localeCompare(b._id));

    return {
      user: {
        credits: user.credits,
        totalEarnings: user.totalEarnings,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
      },
      statistics: {
        totalSubmissions,
        verifiedSubmissions,
        successRate: totalSubmissions > 0 ? (verifiedSubmissions / totalSubmissions) * 100 : 0,
      },
      recentSubmissions,
      chartData,
    };
  },
};

const MIN_WITHDRAWAL_AMOUNT = 100;
const CREDITS_TO_MONEY_RATE = 0.01;

export const mockWithdrawalService = {
  requestWithdrawal: async (amount: number, paymentMethod: string, paymentDetails: string): Promise<any> => {
    const userId = getStorageItem(STORAGE_KEYS.CURRENT_USER, '');
    const users: User[] = getStorageItem(STORAGE_KEYS.USERS, []);
    const withdrawals: Withdrawal[] = getStorageItem(STORAGE_KEYS.WITHDRAWALS, []);

    const user = users.find(u => u.id === userId);
    if (!user) {
      throw new Error('User not found');
    }

    if (amount < MIN_WITHDRAWAL_AMOUNT) {
      throw {
        response: {
          data: {
            error: 'Insufficient credits',
            message: `Minimum withdrawal amount is ${MIN_WITHDRAWAL_AMOUNT} credits`,
          },
        },
      };
    }

    if (user.credits < amount) {
      throw {
        response: {
          data: {
            error: 'Insufficient credits',
            message: `You only have ${user.credits} credits`,
          },
        },
      };
    }

    // Check for pending withdrawals
    const pendingWithdrawal = withdrawals.find(
      w => w.userId === userId && w.status === 'pending'
    );

    if (pendingWithdrawal) {
      throw {
        response: {
          data: {
            error: 'Pending withdrawal exists',
            message: 'You already have a pending withdrawal request',
          },
        },
      };
    }

    // Create withdrawal
    const withdrawal: Withdrawal = {
      id: `withdrawal_${Date.now()}`,
      userId,
      amount,
      paymentMethod,
      paymentDetails,
      status: 'pending',
      requestedAt: new Date(),
    };

    withdrawals.push(withdrawal);
    setStorageItem(STORAGE_KEYS.WITHDRAWALS, withdrawals);

    // Deduct credits
    user.credits -= amount;
    const userIndex = users.findIndex(u => u.id === userId);
    users[userIndex] = user;
    setStorageItem(STORAGE_KEYS.USERS, users);

    return {
      success: true,
      withdrawal: {
        id: withdrawal.id,
        amount,
        moneyAmount: amount * CREDITS_TO_MONEY_RATE,
        status: withdrawal.status,
        requestedAt: withdrawal.requestedAt,
      },
      remainingCredits: user.credits,
    };
  },

  getHistory: async (): Promise<any> => {
    const userId = getStorageItem(STORAGE_KEYS.CURRENT_USER, '');
    const withdrawals: Withdrawal[] = getStorageItem(STORAGE_KEYS.WITHDRAWALS, []);

    const userWithdrawals = withdrawals
      .filter(w => w.userId === userId)
      .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime())
      .map(w => ({
        id: w.id,
        amount: w.amount,
        moneyAmount: w.amount * CREDITS_TO_MONEY_RATE,
        status: w.status,
        paymentMethod: w.paymentMethod,
        requestedAt: w.requestedAt,
        processedAt: w.processedAt,
      }));

    return {
      withdrawals: userWithdrawals,
    };
  },
};
