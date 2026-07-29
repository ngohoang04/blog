import express from 'express';
import { getAll, getById, create, update, deleteProject } from '../controllers/projectController.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getAll);
router.get('/:id', getById);

router.post('/', verifyToken, isAdmin, create);
router.put('/:id', verifyToken, isAdmin, update);
router.delete('/:id', verifyToken, isAdmin, deleteProject);

export default router;
