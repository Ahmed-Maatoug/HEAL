// Auth feature types
export interface Student {
  id: string;
  faculty?: string | null;
  studentStatus?: string | null;
  promotion?: string | null;
  specialty?: string | null;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  phoneNumber?: string | null;
  profilePictureUrl?: string | null;
  status?: string | null;
  onboardingCompletedAt?: string | null;
  studentId?: string;
  student?: Student | null;
  createdAt?: string;
  updatedAt?: string;
  lastLoginAt?: string | null;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}
