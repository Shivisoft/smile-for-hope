// Frontend-only API service using localStorage
import {
  mockAuthService,
  mockSubmissionService,
  mockDashboardService,
  mockWithdrawalService,
} from './mockApi';

export const authService = {
  loginWithGoogle: async (token: string) => {
    return await mockAuthService.loginWithGoogle(token);
  },
  getMe: async () => {
    return await mockAuthService.getMe();
  },
};

export const submissionService = {
  submitSmile: async (imageFile: File) => {
    try {
      return await mockSubmissionService.submitSmile(imageFile);
    } catch (error: any) {
      throw error;
    }
  },
  getHistory: async (page = 1, limit = 20) => {
    return await mockSubmissionService.getHistory(page, limit);
  },
};

export const dashboardService = {
  getDashboard: async () => {
    return await mockDashboardService.getDashboard();
  },
};

export const withdrawalService = {
  requestWithdrawal: async (amount: number, paymentMethod: string, paymentDetails: string) => {
    try {
      return await mockWithdrawalService.requestWithdrawal(amount, paymentMethod, paymentDetails);
    } catch (error: any) {
      throw error;
    }
  },
  getHistory: async () => {
    return await mockWithdrawalService.getHistory();
  },
};
