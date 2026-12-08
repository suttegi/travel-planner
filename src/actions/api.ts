import axios, { isAxiosError, type AxiosError } from 'axios';
import type { Router } from 'vue-router';
import { useAuthStore } from '@/store/auth';

export const api = axios.create({ baseURL: 'http://localhost:3001' });

export const getErrorMessage = (error: unknown) => {
  if (!isAxiosError<{ message?: string; errors?: string[] }>(error)) return 'Что-то пошло не так';
  if (!error.response) return 'Сервер недоступен';
  const { data } = error.response;
  return data?.errors?.join('\n') ?? data?.message ?? `Ошибка сервера (${error.response.status})`;
};

export const setupInterceptors = (router: Router) => {
  api.interceptors.request.use((config) => {
    const auth = useAuthStore();
    if (auth.token) config.headers.Authorization = `Bearer ${auth.token}`;
    return config;
  });

  api.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      const route = router.currentRoute.value;
      if (error.response?.status === 401 && route.path !== '/login') {
        useAuthStore().logout();
        if (route.meta.requiresAuth) {
          void router.push({ path: '/login', query: { redirect: route.fullPath } });
        }
      }
      return Promise.reject(error);
    },
  );
};
