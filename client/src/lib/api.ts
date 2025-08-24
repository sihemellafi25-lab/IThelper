import type { User, DemandWithDetails, PC } from '@shared/schema';

export const API_BASE = '/api';

export async function apiRequest<T = any>(
  method: string,
  url: string,
  data: any = null
): Promise<T> {
  const config: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  };
  
  if (data) {
    config.body = JSON.stringify(data);
  }
  
  const response = await fetch(`${API_BASE}${url}`, config);
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || response.statusText);
  }
  
  return response.json();
}

export const api = {
  // Auth
  login: (credentials: { email: string; password: string }) => 
    apiRequest<User>('POST', '/auth/login', credentials),
  register: (userData: { name: string; email: string; password: string }) => 
    apiRequest<User>('POST', '/auth/register', userData),
  logout: () => apiRequest('POST', '/auth/logout'),
  me: () => apiRequest<User>('GET', '/auth/me'),
  
  // Users
  getUser: (id: string) => apiRequest<User>('GET', `/users/${id}`),
  updateUser: (id: string, updates: Partial<User>) => 
    apiRequest<User>('PUT', `/users/${id}`, updates),
  getTechnicians: () => apiRequest<User[]>('GET', '/users'),
  
  // Demands
  createDemand: (demand: { description: string }) => 
    apiRequest<DemandWithDetails>('POST', '/demands', demand),
  getMyDemands: () => apiRequest<DemandWithDetails[]>('GET', '/demands/mine'),
  getAllDemands: () => apiRequest<DemandWithDetails[]>('GET', '/demands'),
  assignDemand: (id: string, techId: string) => 
    apiRequest<DemandWithDetails>('PATCH', `/demands/${id}/assign`, { tech_id: techId }),
  
  // Work
  getCurrentWork: () => apiRequest<DemandWithDetails[]>('GET', '/work/current'),
  fixDemand: (id: string) => apiRequest<DemandWithDetails>('PATCH', `/work/${id}/fix`),
  approveDemand: (id: string) => apiRequest<DemandWithDetails>('PATCH', `/demands/${id}/approve`),
  
  // PCs
  createPC: (pc: { id: string; name: string; details?: string; assigned_user_id: string }) => 
    apiRequest<PC>('POST', '/pcs', pc),
  searchPCs: (query: string) => 
    apiRequest<PC[]>('GET', `/pcs/search?q=${encodeURIComponent(query)}`),
  getPC: (id: string) => apiRequest<PC>('GET', `/pcs/${id}`),
};