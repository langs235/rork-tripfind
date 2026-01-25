export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  error?: string;
  errorCode?: 'INVALID_CREDENTIALS' | 'USER_EXISTS' | 'USER_NOT_FOUND' | 'WEAK_PASSWORD' | 'INVALID_EMAIL' | 'NETWORK_ERROR' | 'UNKNOWN';
}

export interface PasswordResetResponse {
  success: boolean;
  message?: string;
  error?: string;
}

const SIMULATED_DELAY = 1500;

const MOCK_USERS: Record<string, { password: string; user: User }> = {
  'demo@tripfind.com': {
    password: 'Demo123!',
    user: {
      id: 'user_demo_001',
      email: 'demo@tripfind.com',
      fullName: 'Demo User',
      avatarUrl: 'https://i.pravatar.cc/150?img=12',
      createdAt: '2024-01-15T10:00:00Z',
    },
  },
};

const simulateNetworkDelay = () => new Promise(resolve => setTimeout(resolve, SIMULATED_DELAY));

const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password: string): { valid: boolean; message?: string } => {
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters' };
  }
  if (!/[a-zA-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }
  return { valid: true };
};

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    console.log('[AuthService] Login attempt:', email);
    await simulateNetworkDelay();

    if (!validateEmail(email)) {
      console.log('[AuthService] Invalid email format');
      return {
        success: false,
        error: 'Please enter a valid email address',
        errorCode: 'INVALID_EMAIL',
      };
    }

    const normalizedEmail = email.toLowerCase().trim();
    const mockUser = MOCK_USERS[normalizedEmail];

    if (mockUser && mockUser.password === password) {
      console.log('[AuthService] Login successful');
      return {
        success: true,
        user: mockUser.user,
        token: `mock_token_${Date.now()}`,
      };
    }

    if (normalizedEmail.includes('@') && password.length >= 6) {
      const newUser: User = {
        id: `user_${Date.now()}`,
        email: normalizedEmail,
        fullName: normalizedEmail.split('@')[0],
        createdAt: new Date().toISOString(),
      };
      console.log('[AuthService] Login successful (simulated)');
      return {
        success: true,
        user: newUser,
        token: `mock_token_${Date.now()}`,
      };
    }

    console.log('[AuthService] Invalid credentials');
    return {
      success: false,
      error: 'Invalid email or password. Please try again.',
      errorCode: 'INVALID_CREDENTIALS',
    };
  },

  async register(email: string, password: string, fullName?: string): Promise<AuthResponse> {
    console.log('[AuthService] Register attempt:', email);
    await simulateNetworkDelay();

    if (!validateEmail(email)) {
      console.log('[AuthService] Invalid email format');
      return {
        success: false,
        error: 'Please enter a valid email address',
        errorCode: 'INVALID_EMAIL',
      };
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      console.log('[AuthService] Weak password');
      return {
        success: false,
        error: passwordValidation.message,
        errorCode: 'WEAK_PASSWORD',
      };
    }

    const normalizedEmail = email.toLowerCase().trim();
    
    if (MOCK_USERS[normalizedEmail]) {
      console.log('[AuthService] User already exists');
      return {
        success: false,
        error: 'An account with this email already exists. Please sign in instead.',
        errorCode: 'USER_EXISTS',
      };
    }

    const newUser: User = {
      id: `user_${Date.now()}`,
      email: normalizedEmail,
      fullName: fullName?.trim() || normalizedEmail.split('@')[0],
      createdAt: new Date().toISOString(),
    };

    console.log('[AuthService] Registration successful');
    return {
      success: true,
      user: newUser,
      token: `mock_token_${Date.now()}`,
    };
  },

  async resetPassword(email: string): Promise<PasswordResetResponse> {
    console.log('[AuthService] Password reset request:', email);
    await simulateNetworkDelay();

    if (!validateEmail(email)) {
      return {
        success: false,
        error: 'Please enter a valid email address',
      };
    }

    console.log('[AuthService] Password reset email sent (simulated)');
    return {
      success: true,
      message: 'If an account exists with this email, you will receive a password reset link shortly.',
    };
  },

  async verifyResetCode(email: string, code: string): Promise<{ success: boolean; error?: string }> {
    console.log('[AuthService] Verify reset code:', email, code);
    await simulateNetworkDelay();

    if (code.length === 6 && /^\d+$/.test(code)) {
      return { success: true };
    }

    return {
      success: false,
      error: 'Invalid or expired verification code',
    };
  },

  async setNewPassword(email: string, code: string, newPassword: string): Promise<AuthResponse> {
    console.log('[AuthService] Set new password:', email);
    await simulateNetworkDelay();

    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.valid) {
      return {
        success: false,
        error: passwordValidation.message,
        errorCode: 'WEAK_PASSWORD',
      };
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user: User = {
      id: `user_${Date.now()}`,
      email: normalizedEmail,
      fullName: normalizedEmail.split('@')[0],
      createdAt: new Date().toISOString(),
    };

    console.log('[AuthService] Password reset successful');
    return {
      success: true,
      user,
      token: `mock_token_${Date.now()}`,
    };
  },

  async saveUserPreferences(userId: string, preferences: Record<string, unknown>): Promise<{ success: boolean; error?: string }> {
    console.log('[AuthService] Saving user preferences:', userId, preferences);
    await simulateNetworkDelay();

    console.log('[AuthService] Preferences saved successfully');
    return { success: true };
  },

  async getUserPreferences(userId: string): Promise<{ success: boolean; preferences?: Record<string, unknown>; error?: string }> {
    console.log('[AuthService] Fetching user preferences:', userId);
    await simulateNetworkDelay();

    return {
      success: true,
      preferences: {},
    };
  },

  async logout(): Promise<void> {
    console.log('[AuthService] Logout');
    await new Promise(resolve => setTimeout(resolve, 500));
  },
};
