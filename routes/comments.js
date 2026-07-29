import express from 'express';
import { getByPost, create, deleteComment } from '../controllers/commentController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/post/:postId', getByPost);
router.post('/post/:postId', verifyToken, create);
router.delete('/:id', verifyToken, deleteComment);

export default router;
