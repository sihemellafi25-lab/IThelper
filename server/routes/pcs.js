import express from 'express';
import { db } from '../lib/db.js';
import { authMiddleware } from '../auth/jwt.js';
import { requireRole } from '../auth/requireRole.js';

const router = express.Router();

// Create PC (admin only)
router.post('/', authMiddleware, requireRole('admin'), (req, res) => {
  try {
    const { id, name, details, assigned_user_id } = req.body;
    
    if (!id || !name || !assigned_user_id) {
      return res.status(400).json({ message: 'id, name, and assigned_user_id are required' });
    }
    
    // Check if PC ID already exists
    const existing = db.prepare('SELECT * FROM pcs WHERE id = ?').get(id);
    if (existing) {
      return res.status(400).json({ message: 'PC ID already exists' });
    }
    
    // Verify user exists
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(assigned_user_id);
    if (!user) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }
    
    const insertPC = db.prepare(`
      INSERT INTO pcs (id, name, details, assigned_user_id, added_at)
      VALUES (?, ?, ?, ?, datetime('now'))
    `);
    
    insertPC.run(id, name, details || null, assigned_user_id);
    
    const pc = db.prepare(`
      SELECT p.*, u.name as assigned_user_name
      FROM pcs p
      JOIN users u ON p.assigned_user_id = u.id
      WHERE p.id = ?
    `).get(id);
    
    res.status(201).json(pc);
  } catch (error) {
    console.error('Create PC error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Search PCs
router.get('/search', authMiddleware, (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || !q.trim()) {
      return res.json([]);
    }
    
    const query = q.trim();
    
    // First try exact ID match
    const exactMatch = db.prepare(`
      SELECT p.*, u.name as assigned_user_name
      FROM pcs p
      JOIN users u ON p.assigned_user_id = u.id
      WHERE p.id = ?
    `).get(query);
    
    if (exactMatch) {
      return res.json([exactMatch]);
    }
    
    // Then search by name
    const nameMatches = db.prepare(`
      SELECT p.*, u.name as assigned_user_name
      FROM pcs p
      JOIN users u ON p.assigned_user_id = u.id
      WHERE p.name LIKE ?
      ORDER BY p.added_at DESC
      LIMIT 10
    `).all(`%${query}%`);
    
    res.json(nameMatches);
  } catch (error) {
    console.error('Search PCs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get PC by ID
router.get('/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    
    const pc = db.prepare(`
      SELECT p.*, u.name as assigned_user_name
      FROM pcs p
      JOIN users u ON p.assigned_user_id = u.id
      WHERE p.id = ?
    `).get(id);
    
    if (!pc) {
      return res.status(404).json({ message: 'PC not found' });
    }
    
    res.json(pc);
  } catch (error) {
    console.error('Get PC error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
