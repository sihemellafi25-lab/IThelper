export const API_BASE = '/api';

export async function apiRequest(method, url, data = null) {
  const config = {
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
  login: (credentials) => apiRequest('POST', '/auth/login', credentials),
  register: (userData) => apiRequest('POST', '/auth/register', userData),
  logout: () => apiRequest('POST', '/auth/logout'),
  me: () => apiRequest('GET', '/auth/me'),
  
  // Users
  getUser: (id) => apiRequest('GET', `/users/${id}`),
  updateUser: (id, updates) => apiRequest('PUT', `/users/${id}`, updates),
  getTechnicians: () => apiRequest('GET', '/users'),
  
  // Demands
  createDemand: (demand) => apiRequest('POST', '/demands', demand),
  getMyDemands: () => apiRequest('GET', '/demands/mine'),
  getAllDemands: () => apiRequest('GET', '/demands'),
  assignDemand: (id, techId) => apiRequest('PATCH', `/demands/${id}/assign`, { tech_id: techId }),
  
  // Work
  getCurrentWork: () => apiRequest('GET', '/work/current'),
  fixDemand: (id) => apiRequest('PATCH', `/work/${id}/fix`),
  
  // PCs
  createPC: (pc) => apiRequest('POST', '/pcs', pc),
  searchPCs: (query) => apiRequest('GET', `/pcs/search?q=${encodeURIComponent(query)}`),
  getPC: (id) => apiRequest('GET', `/pcs/${id}`),
};
