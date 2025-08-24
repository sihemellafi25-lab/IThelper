import express from 'express';
import { db } from '../lib/db.js';
import { authMiddleware } from '../auth/jwt.js';
import { requireRole } from '../auth/requireRole.js';

const router = express.Router();

// Get current work (assigned demands)
router.get('/current', authMiddleware, requireRole('tech', 'admin'), (req, res) => {
  try {
    const demands = db.prepare(`
      SELECT d.*, u.name as user_name, t.name as assigned_tech_name
      FROM demands d 
      JOIN users u ON d.user_id = u.id 
      LEFT JOIN users t ON d.assigned_tech_id = t.id
      WHERE d.status = 'assigned'
      ORDER BY d.created_at DESC
    `).all();
    
    res.json(demands);
  } catch (error) {
    console.error('Get current work error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark demand as fixed
router.patch('/:id/fix', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    
    // Get the demand to check assignment
    const demand = db.prepare('SELECT * FROM demands WHERE id = ?').get(id);
    if (!demand) {
      return res.status(404).json({ message: 'Demand not found' });
    }
    
    // Check if user can fix this demand (assigned tech or admin)
    if (req.user.role !== 'admin' && demand.assigned_tech_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Update demand status
    const updateDemand = db.prepare(`
      UPDATE demands 
      SET status = 'fixed', updated_at = datetime('now')
      WHERE id = ?
    `);
    
    updateDemand.run(id);
    
    // Get updated demand
    const updatedDemand = db.prepare(`
      SELECT d.*, u.name as user_name, t.name as assigned_tech_name
      FROM demands d 
      JOIN users u ON d.user_id = u.id 
      LEFT JOIN users t ON d.assigned_tech_id = t.id
      WHERE d.id = ?
    `).get(id);
    
    res.json(updatedDemand);
  } catch (error) {
    console.error('Fix demand error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
