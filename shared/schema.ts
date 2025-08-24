// Database types for the IT Help Desk System
export interface User {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: 'user' | 'agent' | 'tech' | 'admin';
  phone?: string;
  avatar_url?: string;
  created_at: string;
}

export interface InsertUser {
  id?: string;
  name: string;
  email: string;
  password_hash: string;
  role: 'user' | 'agent' | 'tech' | 'admin';
  phone?: string;
  avatar_url?: string;
}

export interface PC {
  id: string;
  name: string;
  details?: string;
  added_at: string;
  assigned_user_id: string;
}

export interface InsertPC {
  id: string;
  name: string;
  details?: string;
  assigned_user_id: string;
}

export interface Demand {
  id: string;
  user_id: string;
  description: string;
  status: 'new' | 'assigned' | 'in_progress' | 'completed' | 'approved' | 'fixed';
  assigned_tech_id?: string;
  created_at: string;
  updated_at: string;
}

export interface InsertDemand {
  user_id: string;
  description: string;
  status?: 'new' | 'assigned' | 'in_progress' | 'completed' | 'approved' | 'fixed';
  assigned_tech_id?: string;
}

export interface DemandWithDetails extends Demand {
  user_name?: string;
  assigned_tech_name?: string;
}
