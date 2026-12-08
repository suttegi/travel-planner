import type { RouteRecordRaw } from 'vue-router';
import type { Role } from '@/types/auth';

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean;
    guestOnly?: boolean;
    roles?: Role[];
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('@/pages/IndexPage.vue') },
      { path: 'search-results', component: () => import('@/pages/flight/SearchResultPage.vue') },
      {
        path: 'booking/:flightId',
        component: () => import('@/pages/flight/BookPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'my-tickets',
        component: () => import('@/pages/MyTicketsPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'admin',
        component: () => import('@/pages/AdminPage.vue'),
        meta: { requiresAuth: true, roles: ['admin'] },
      },
      {
        path: 'login',
        component: () => import('@/pages/LoginPage.vue'),
        meta: { guestOnly: true },
      },
      {
        path: 'register',
        component: () => import('@/pages/RegisterPage.vue'),
        meta: { guestOnly: true },
      },
      { path: ':catchAll(.*)*', component: () => import('@/pages/ErrorNotFound.vue') },
    ],
  },
];

export default routes;
