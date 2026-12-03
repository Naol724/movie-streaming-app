import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import * as ctrl from './notifications.controller.js';

const router = Router();
router.use(authenticate);

router.get('/',              ctrl.getNotifications);
router.patch('/:id/read',   ctrl.markRead);
router.patch('/read-all',   ctrl.markAllRead);
router.delete('/:id',        ctrl.deleteNotification);

export default router;
