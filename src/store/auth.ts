import { defineStore, acceptHMRUpdate } from 'pinia';
import { isAxiosError } from 'axios';
import type { RegisterPayload, Role, User } from '@/types/auth';
import { getMe, login, register } from '@/actions/auth';

interface AuthState {
  token: string | null;
  user: User | null;
  loading: boolean;
  error: string | null;
}

const errorMessage = (error: unknown) =>
  isAxiosError<{ message?: string }>(error)
    ? (error.response?.data?.message ?? 'Сервер недоступен')
    : 'Что-то пошло не так';

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    token: localStorage.getItem('token'),
    user: null,
    loading: false,
    error: null,
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    role: (state): Role | null => state.user?.role ?? null,
    isAdmin: (state) => state.user?.role === 'admin',
  },

  actions: {
    setSession(token: string, user: User) {
      this.token = token;
      this.user = user;
      localStorage.setItem('token', token);
    },

    async login(username: string, password: string) {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await login({ username, password });
        this.setSession(data.token, data.user);
        return true;
      } catch (error) {
        this.error = errorMessage(error);
        return false;
      } finally {
        this.loading = false;
      }
    },

    async register(payload: RegisterPayload) {
      this.loading = true;
      this.error = null;
      try {
        const { data } = await register(payload);
        this.setSession(data.token, data.user);
        return true;
      } catch (error) {
        this.error = errorMessage(error);
        return false;
      } finally {
        this.loading = false;
      }
    },

    async fetchMe() {
      try {
        const { data } = await getMe();
        this.user = data;
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 401) this.logout();
      }
    },

    hasRole(roles: Role[]) {
      return !!this.user && roles.includes(this.user.role);
    },

    logout() {
      this.token = null;
      this.user = null;
      localStorage.removeItem('token');
    },
  },
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot));
}
