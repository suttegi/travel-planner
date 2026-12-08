import { api } from '@/actions/api';
import type { RegisterPayload, User } from '@/types/auth';

type AuthResponse = { token: string; user: User };

export const login = (body: { username: string; password: string }) =>
  api.post<AuthResponse>('/auth/login', body);

export const register = (body: RegisterPayload) => api.post<AuthResponse>('/auth/register', body);

export const getMe = () => api.get<User>('/auth/me');
