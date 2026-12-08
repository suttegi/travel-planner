import { api } from '@/actions/api';
import type { AdminBooking, AdminUser } from '@/types/auth';

export const getUsers = () => api.get<AdminUser[]>('/admin/users');

export const getAllBookings = () => api.get<AdminBooking[]>('/admin/bookings');
