import { Router } from 'express';
import { db } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// Get current work for technician
router.get('/current', requireAuth, (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    // Only technicians can see their current work
    if (user.role !== 'tech') {
      return res.status(403).json({ message: 'Only technicians can access current work' });
    }

    const work = db.prepare(`
      SELECT d.*, u.name as user_name, t.name as assigned_tech_name
      FROM demands d
      LEFT JOIN users u ON d.user_id = u.id
      LEFT JOIN users t ON d.assigned_tech_id = t.id
      WHERE d.assigned_tech_id = ? 
      AND d.status IN ('assigned', 'in_progress')
      ORDER BY d.created_at ASC
    `).all(user.id);

    res.json(work);
  } catch (error) {
    console.error('Error fetching current work:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark demand as fixed/completed
router.patch('/:id/fix', requireAuth, (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    // Only technicians can mark work as fixed
    if (user.role !== 'tech') {
      return res.status(403).json({ message: 'Only technicians can mark work as completed' });
    }

    const { id } = req.params;

    // Verify the demand is assigned to this technician
    const demand = db.prepare(`
      SELECT * FROM demands WHERE id = ? AND assigned_tech_id = ?
    `).get(id, user.id);

    if (!demand) {
      return res.status(404).json({ message: 'Demand not found or not assigned to you' });
    }

    // Update status to completed (waiting for admin approval)
    db.prepare(`
      UPDATE demands 
      SET status = 'completed', updated_at = datetime('now')
      WHERE id = ?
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
    console.error('Error marking work as completed:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;