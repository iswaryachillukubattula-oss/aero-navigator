import { Router } from 'express';
import { analyzeRoute } from '../controllers/routeController.js';

const router = Router();

router.get('/analyze', analyzeRoute);

export default router;
