import type { User, InsertUser, PC, InsertPC, Demand, InsertDemand, DemandWithDetails } from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getTechnicians(): Promise<User[]>;
  
  // Demand methods
  createDemand(demand: InsertDemand): Promise<Demand>;
  getDemandsByUserId(userId: string): Promise<DemandWithDetails[]>;
  getAllDemands(): Promise<DemandWithDetails[]>;
  getDemand(id: string): Promise<DemandWithDetails | undefined>;
  updateDemand(id: string, updates: Partial<Demand>): Promise<Demand | undefined>;
  
  // PC methods
  createPC(pc: InsertPC): Promise<PC>;
  getPC(id: string): Promise<PC | undefined>;
  searchPCs(query: string): Promise<PC[]>;
  
  // Work methods
  getCurrentWork(): Promise<DemandWithDetails[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private demands: Map<string, Demand>;
  private pcs: Map<string, PC>;

  constructor() {
    this.users = new Map();
    this.demands = new Map();
    this.pcs = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = insertUser.id || `usr_${Math.random().toString(36).substr(2, 9)}`;
    const user: User = {
      ...insertUser,
      id,
      created_at: new Date().toISOString()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getTechnicians(): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === 'tech');
  }

  async createDemand(insertDemand: InsertDemand): Promise<Demand> {
    const id = `dem_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();
    const demand: Demand = {
      id,
      ...insertDemand,
      status: insertDemand.status || 'new',
      created_at: now,
      updated_at: now
    };
    this.demands.set(id, demand);
    return demand;
  }

  async getDemandsByUserId(userId: string): Promise<DemandWithDetails[]> {
    const demands = Array.from(this.demands.values())
      .filter(demand => demand.user_id === userId);
    
    return Promise.all(demands.map(async demand => {
      const user = await this.getUser(demand.user_id);
      const assignedTech = demand.assigned_tech_id ? await this.getUser(demand.assigned_tech_id) : undefined;
      
      return {
        ...demand,
        user_name: user?.name,
        assigned_tech_name: assignedTech?.name
      };
    }));
  }

  async getAllDemands(): Promise<DemandWithDetails[]> {
    const demands = Array.from(this.demands.values());
    
    return Promise.all(demands.map(async demand => {
      const user = await this.getUser(demand.user_id);
      const assignedTech = demand.assigned_tech_id ? await this.getUser(demand.assigned_tech_id) : undefined;
      
      return {
        ...demand,
        user_name: user?.name,
        assigned_tech_name: assignedTech?.name
      };
    }));
  }

  async getDemand(id: string): Promise<DemandWithDetails | undefined> {
    const demand = this.demands.get(id);
    if (!demand) return undefined;

    const user = await this.getUser(demand.user_id);
    const assignedTech = demand.assigned_tech_id ? await this.getUser(demand.assigned_tech_id) : undefined;
    
    return {
      ...demand,
      user_name: user?.name,
      assigned_tech_name: assignedTech?.name
    };
  }

  async updateDemand(id: string, updates: Partial<Demand>): Promise<Demand | undefined> {
    const demand = this.demands.get(id);
    if (!demand) return undefined;
    
    const updatedDemand = { 
      ...demand, 
      ...updates,
      updated_at: new Date().toISOString()
    };
    this.demands.set(id, updatedDemand);
    return updatedDemand;
  }

  async createPC(insertPC: InsertPC): Promise<PC> {
    const pc: PC = {
      ...insertPC,
      added_at: new Date().toISOString()
    };
    this.pcs.set(insertPC.id, pc);
    return pc;
  }

  async getPC(id: string): Promise<PC | undefined> {
    return this.pcs.get(id);
  }

  async searchPCs(query: string): Promise<PC[]> {
    const pcs = Array.from(this.pcs.values());
    
    // Exact ID match first
    const exactMatch = pcs.find(pc => pc.id === query);
    if (exactMatch) return [exactMatch];
    
    // Name search
    return pcs.filter(pc => 
      pc.name.toLowerCase().includes(query.toLowerCase())
    );
  }

  async getCurrentWork(): Promise<DemandWithDetails[]> {
    const assignedDemands = Array.from(this.demands.values())
      .filter(demand => demand.status === 'assigned');
    
    return Promise.all(assignedDemands.map(async demand => {
      const user = await this.getUser(demand.user_id);
      const assignedTech = demand.assigned_tech_id ? await this.getUser(demand.assigned_tech_id) : undefined;
      
      return {
        ...demand,
        user_name: user?.name,
        assigned_tech_name: assignedTech?.name
      };
    }));
  }
}

export const storage = new MemStorage();
