// src/types/user.ts

export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  location?: string;
  bio?: string;
  avatar?: string;
  joinDate: string;
  posts?: number;
  followers?: number;
  following?: number;
}

export interface UserUpdateRequest {
  fullName?: string;
  email?: string;
  phone?: string;
  location?: string;
  bio?: string;
  avatar?: string;
}