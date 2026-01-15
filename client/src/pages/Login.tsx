import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/api';
import { Smile } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();

  const handleMockLogin = async () => {
    try {
      // Mock Google login - no actual Google OAuth needed
      const mockToken = `mock_google_token_${Date.now()}`;
      const data = await authService.loginWithGoogle(mockToken);
      await login(data.token);
      window.location.href = '/';
    } catch (error) {
      console.error('Login error:', error);
      alert('Login failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-success-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="flex justify-center">
            <div className="bg-primary-100 p-4 rounded-full">
              <Smile className="h-16 w-16 text-primary-600" />
            </div>
          </div>
          <h2 className="mt-6 text-4xl font-extrabold text-gray-900">
            SmileForHope
          </h2>
          <p className="mt-2 text-lg text-gray-600">
            Earn money by simply smiling! 😊
          </p>
          <p className="mt-4 text-sm text-gray-500">
            Sign in with your Gmail account to get started
          </p>
        </div>
        <div className="mt-8 flex justify-center">
          <button
            onClick={handleMockLogin}
            className="px-8 py-3 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center shadow-md"
          >
            <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Sign in with Google (Demo)
          </button>
        </div>
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500">
            By signing in, you agree to our terms of service and privacy policy.
            One account per person.
          </p>
        </div>
      </div>
    </div>
  );
}
