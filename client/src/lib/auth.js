import { api } from './api.js';

export const AUTH_STORAGE_KEY = 'auth_user';

export function getStoredUser() {
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  if (user) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}

export async function refreshUser() {
  try {
    const user = await api.me();
    setStoredUser(user);
    return user;
  } catch {
    setStoredUser(null);
    return null;
  }
}

export function hasRole(user, allowedRoles) {
  if (!user) return false;
  return allowedRoles.includes(user.role);
}
