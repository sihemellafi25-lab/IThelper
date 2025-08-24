import { Router } from 'express';
import { db } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// Get all demands (admin only)
router.get('/', requireAuth, (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    // Only admin can see all demands
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const demands = db.prepare(`
      SELECT d.*, u.name as user_name, t.name as assigned_tech_name
      FROM demands d
      LEFT JOIN users u ON d.user_id = u.id
      LEFT JOIN users t ON d.assigned_tech_id = t.id
      ORDER BY d.created_at DESC
    `).all();

    res.json(demands);
  } catch (error) {
    console.error('Error fetching demands:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's own demands
router.get('/mine', requireAuth, (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const demands = db.prepare(`
      SELECT d.*, u.name as user_name, t.name as assigned_tech_name
      FROM demands d
      LEFT JOIN users u ON d.user_id = u.id
      LEFT JOIN users t ON d.assigned_tech_id = t.id
      WHERE d.user_id = ?
      ORDER BY d.created_at DESC
    `).all(user.id);

    res.json(demands);
  } catch (error) {
    console.error('Error fetching user demands:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new demand (agent only)
router.post('/', requireAuth, (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    // Only agents can create demands
    if (user.role !== 'agent') {
      return res.status(403).json({ message: 'Only agents can create demands' });
    }

    const { description } = req.body;

    if (!description) {
      return res.status(400).json({ message: 'Description is required' });
    }

    const demandId = `demand-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const demand = db.prepare(`
      INSERT INTO demands (id, user_id, description, status, created_at, updated_at)
      VALUES (?, ?, ?, 'new', datetime('now'), datetime('now'))
    `).run(demandId, user.id, description);

    const newDemand = db.prepare(`
      SELECT d.*, u.name as user_name, t.name as assigned_tech_name
      FROM demands d
      LEFT JOIN users u ON d.user_id = u.id
      LEFT JOIN users t ON d.assigned_tech_id = t.id
      WHERE d.id = ?
    `).get(demandId);

    res.status(201).json(newDemand);
  } catch (error) {
    console.error('Error creating demand:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Assign demand to technician (admin only)
router.patch('/:id/assign', requireAuth, (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can assign demands' });
    }

    const { id } = req.params;
    const { tech_id } = req.body;

    if (!tech_id) {
      return res.status(400).json({ message: 'Technician ID is required' });
    }

    db.prepare(`
      UPDATE demands 
      SET assigned_tech_id = ?, status = 'assigned', updated_at = datetime('now')
      WHERE id = ?
    `).run(tech_id, id);

    const updatedDemand = db.prepare(`
      SELECT d.*, u.name as user_name, t.name as assigned_tech_name
      FROM demands d
      LEFT JOIN users u ON d.user_id = u.id
      LEFT JOIN users t ON d.assigned_tech_id = t.id
      WHERE d.id = ?
    `).get(id);

    res.json(updatedDemand);
  } catch (error) {
    console.error('Error assigning demand:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve completed work (admin only)
router.patch('/:id/approve', requireAuth, (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can approve work' });
    }

    const { id } = req.params;

    db.prepare(`
      UPDATE demands 
      SET status = 'approved', updated_at = datetime('now')
      WHERE id = ? AND status = 'completed'
    `).run(id);

    const updatedDemand = db.prepare(`
      SELECT d.*, u.name as user_name, t.name as assigned_tech_name
      FROM demands d
      LEFT JOIN users u ON d.user_id = u.id
      LEFT JOIN users t ON d.assigned_tech_id = t.id
      WHERE d.id = ?
    `).get(id);

    res.json(updatedDemand);
  } catch (error) {
    console.error('Error approving demand:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;