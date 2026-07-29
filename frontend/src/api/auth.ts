import { apiClient } from './client';
import { User } from '../types';

interface AuthResponse {
  token: string;
  user: User;
}

export const registerRequest = (email: string, password: string, name?: string) =>
  apiClient.post<AuthResponse>('/auth/register', { email, password, name }).then((r) => r.data);

export const loginRequest = (email: string, password: string) =>
  apiClient.post<AuthResponse>('/auth/login', { email, password }).then((r) => r.data);
