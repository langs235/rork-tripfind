import { apiClient } from './client';

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  bio?: string;
  location?: string;
  createdAt: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface RegisterResponse {
  user: User;
  token: string;
}

const MOCK_USER: User = {
  id: 'user_1',
  email: 'demo@tripfind.com',
  fullName: 'Demo User',
  avatarUrl: 'https://i.pravatar.cc/150?img=12',
  bio: 'Travel enthusiast exploring the world 🌍',
  location: 'San Francisco, CA',
  createdAt: new Date().toISOString(),
};

const simulateDelay = (ms: number = 800) => 
  new Promise(resolve => setTimeout(resolve, ms));

export const authApi = {
  async login(email: string, password: string): Promise<LoginResponse> {
    console.log('[AuthAPI] Login:', email);
    await simulateDelay();

    return {
      user: MOCK_USER,
      token: `mock_token_${Date.now()}`,
    };
  },

  async register(email: string, password: string, fullName: string): Promise<RegisterResponse> {
    console.log('[AuthAPI] Register:', email);
    await simulateDelay();

    const newUser: User = {
      id: `user_${Date.now()}`,
      email,
      fullName,
      createdAt: new Date().toISOString(),
    };

    return {
      user: newUser,
      token: `mock_token_${Date.now()}`,
    };
  },

  async logout(): Promise<void> {
    console.log('[AuthAPI] Logout');
    await simulateDelay(300);
  },

  async resetPassword(email: string): Promise<{ success: boolean; message: string }> {
    console.log('[AuthAPI] Reset password:', email);
    await simulateDelay();

    return {
      success: true,
      message: 'Password reset email sent',
    };
  },

  async verifyResetCode(email: string, code: string): Promise<{ success: boolean }> {
    console.log('[AuthAPI] Verify reset code:', code);
    await simulateDelay();

    return { success: true };
  },

  async updatePassword(email: string, code: string, newPassword: string): Promise<{ success: boolean }> {
    console.log('[AuthAPI] Update password');
    await simulateDelay();

    return { success: true };
  },

  async getCurrentUser(): Promise<User> {
    console.log('[AuthAPI] Get current user');
    await simulateDelay(300);

    return MOCK_USER;
  },

  async updateProfile(userId: string, updates: Partial<User>): Promise<User> {
    console.log('[AuthAPI] Update profile:', updates);
    await simulateDelay();

    return {
      ...MOCK_USER,
      ...updates,
    };
  },
};
