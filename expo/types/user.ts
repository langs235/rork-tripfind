export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  bio?: string;
  location?: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  coverImage?: string;
  bio: string;
  location: string;
  website?: string;
  joinedDate: string;
  verified: boolean;
  stats: {
    posts: number;
    followers: number;
    following: number;
    trips: number;
  };
  preferences: {
    travelStyle: string[];
    interests: string[];
    budgetRange: string;
    preferredDuration: string;
  };
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface RegisterResponse {
  user: User;
  token: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  message?: string;
  error?: string;
  errorCode?: 'INVALID_CREDENTIALS' | 'USER_EXISTS' | 'USER_NOT_FOUND' | 'WEAK_PASSWORD' | 'INVALID_EMAIL' | 'NETWORK_ERROR' | 'UNKNOWN';
  /**
   * True when signUp created the account but returned no active session (Supabase
   * email confirmation is enabled). The account exists; the user must confirm via
   * the emailed link before an authenticated session is available.
   */
  requiresEmailConfirmation?: boolean;
}
