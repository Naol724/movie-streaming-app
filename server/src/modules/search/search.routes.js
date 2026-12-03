import { Router } from 'express';
import { searchContent } from './search.controller.js';

const router = Router();
router.get('/', searchContent);
export default router;
