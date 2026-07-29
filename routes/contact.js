import express from 'express';
import { create, getAll, markAsRead } from '../controllers/contactController.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/', create);
router.get('/', verifyToken, isAdmin, getAll);
router.put('/:id/read', verifyToken, isAdmin, markAsRead);

export default router;
