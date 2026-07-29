import express from 'express';
import { getAll, getById, create, update, deleteCategory, getPostsByCategory } from '../controllers/categoryController.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getAll);
router.get('/:id', getById);
router.get('/:id/posts', getPostsByCategory);

router.post('/', verifyToken, isAdmin, create);
router.put('/:id', verifyToken, isAdmin, update);
router.delete('/:id', verifyToken, isAdmin, deleteCategory);

export default router;
