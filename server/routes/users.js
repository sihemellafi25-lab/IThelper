import express from 'express';
import { db } from '../lib/db.js';
import { authMiddleware } from '../auth/jwt.js';
import { requireRole } from '../auth/requireRole.js';

const router = express.Router();

// Get user profile
router.get('/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    
    // Users can only access their own profile unless they're admin
    if (req.user.id !== id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const user = db.prepare('SELECT id, name, email, role, phone, avatar_url, created_at FROM users WHERE id = ?').get(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, avatar_url } = req.body;
    
    // Users can only update their own profile unless they're admin
    if (req.user.id !== id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (avatar_url !== undefined) updates.avatar_url = avatar_url;
    
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }
    
    const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
    const values = Object.values(updates);
    
    const updateUser = db.prepare(`UPDATE users SET ${setClause} WHERE id = ?`);
    updateUser.run(...values, id);
    
    const updatedUser = db.prepare('SELECT id, name, email, role, phone, avatar_url, created_at FROM users WHERE id = ?').get(id);
    res.json(updatedUser);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get technicians list
router.get('/', authMiddleware, (req, res) => {
  try {
    const technicians = db.prepare('SELECT id, name, email FROM users WHERE role = "tech"').all();
    res.json(technicians);
  } catch (error) {
    console.error('Get technicians error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
