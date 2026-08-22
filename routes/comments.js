import express from 'express';
import { getByPost, create, deleteComment } from '../controllers/commentController.js';
import { verifyToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/post/:postId', getByPost);
router.post('/post/:postId', optionalAuth, create);
router.delete('/:id', verifyToken, deleteComment);

export default router;
