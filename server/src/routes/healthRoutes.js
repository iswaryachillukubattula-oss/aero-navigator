import { Router } from 'express';
import { getDatabaseStatus } from '../config/db.js';

const router = Router();

// GET /api/health - Verifies that the Express API and database status are reachable
router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Aero Navigator API',
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  });
});

export default router;
