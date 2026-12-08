import type { Booking } from './flight';

export type Role = 'user' | 'admin';

export interface User {
  id: number;
  username: string;
  email: string;
  role: Role;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface AdminUser extends User {
  bookings: number;
}

export interface AdminBooking extends Booking {
  username: string;
}
