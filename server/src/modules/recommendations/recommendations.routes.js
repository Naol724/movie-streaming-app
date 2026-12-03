import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import * as ctrl from './recommendations.controller.js';

const router = Router();

// Public trending recommendations
router.get('/trending', ctrl.getTrending);

// Personalized — requires auth
router.get('/personalized', authenticate, ctrl.getPersonalized);

export default router;
