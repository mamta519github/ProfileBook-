export interface User {
  userId: number;
  username: string;
  email: string;
  role: string;
  profileImage?: string;
  isBanned?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role?: string;
}

export interface AuthResponse {
  token: string;
  userId: number;
  username: string;
  email: string;
  role: string;
  profileImage?: string;
}