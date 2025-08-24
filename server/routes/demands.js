import express from 'express';
import { db } from '../lib/db.js';
import { authMiddleware } from '../auth/jwt.js';
import { requireRole } from '../auth/requireRole.js';

const router = express.Router();

// Create demand (user)
router.post('/', authMiddleware, (req, res) => {
  try {
    const { description } = req.body;
    
    if (!description || !description.trim()) {
      return res.status(400).json({ message: 'Description is required' });
    }
    
    const id = `dem_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();
    
    const insertDemand = db.prepare(`
      INSERT INTO demands (id, user_id, description, status, created_at, updated_at)
      VALUES (?, ?, ?, 'new', ?, ?)
    `);
    
    insertDemand.run(id, req.user.id, description.trim(), now, now);
    
    const demand = db.prepare(`
      SELECT d.*, u.name as user_name 
      FROM demands d 
      JOIN users u ON d.user_id = u.id 
      WHERE d.id = ?
    `).get(id);
    
    res.status(201).json(demand);
  } catch (error) {
    console.error('Create demand error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's own demands
router.get('/mine', authMiddleware, (req, res) => {
  try {
    const demands = db.prepare(`
      SELECT d.*, u.name as user_name, t.name as assigned_tech_name
      FROM demands d 
      JOIN users u ON d.user_id = u.id 
      LEFT JOIN users t ON d.assigned_tech_id = t.id
      WHERE d.user_id = ?
      ORDER BY d.created_at DESC
    `).all(req.user.id);
    
    res.json(demands);
  } catch (error) {
    console.error('Get my demands error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all demands (admin only)
router.get('/', authMiddleware, requireRole('admin'), (req, res) => {
  try {
    const demands = db.prepare(`
      SELECT d.*, u.name as user_name, t.name as assigned_tech_name
      FROM demands d 
      JOIN users u ON d.user_id = u.id 
      LEFT JOIN users t ON d.assigned_tech_id = t.id
      ORDER BY d.created_at DESC
    `).all();
    
    res.json(demands);
  } catch (error) {
    console.error('Get all demands error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Assign demand to technician (admin only)
router.patch('/:id/assign', authMiddleware, requireRole('admin'), (req, res) => {
  try {
    const { id } = req.params;
    const { tech_id } = req.body;
    
    if (!tech_id) {
      return res.status(400).json({ message: 'tech_id is required' });
    }
    
    // Verify technician exists
    const tech = db.prepare('SELECT * FROM users WHERE id = ? AND role = "tech"').get(tech_id);
    if (!tech) {
      return res.status(400).json({ message: 'Invalid technician' });
    }
    
    // Update demand
    const updateDemand = db.prepare(`
      UPDATE demands 
      SET assigned_tech_id = ?, status = 'assigned', updated_at = datetime('now')
      WHERE id = ?
    `);
    
    const result = updateDemand.run(tech_id, id);
    if (result.changes === 0) {
      return res.status(404).json({ message: 'Demand not found' });
    }
    
    // Get updated demand
    const demand = db.prepare(`
      SELECT d.*, u.name as user_name, t.name as assigned_tech_name
      FROM demands d 
      JOIN users u ON d.user_id = u.id 
      LEFT JOIN users t ON d.assigned_tech_id = t.id
      WHERE d.id = ?
    `).get(id);
    
    res.json(demand);
  } catch (error) {
    console.error('Assign demand error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
