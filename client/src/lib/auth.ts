import { api } from './api';
import type { User } from '@shared/schema';

export const AUTH_STORAGE_KEY = 'auth_user';

export function getStoredUser(): User | null {
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: User | null): void {
  if (user) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}

export async function refreshUser(): Promise<User | null> {
  try {
    const user = await api.me();
    setStoredUser(user);
    return user;
  } catch {
    setStoredUser(null);
    return null;
  }
}

export function hasRole(user: User | null, allowedRoles: string[]): boolean {
  if (!user) return false;
  return allowedRoles.includes(user.role);
}