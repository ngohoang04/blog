import express from 'express';
import { getByPost, getAllComments, create, deleteComment } from '../controllers/commentController.js';
import { verifyToken, optionalAuth, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Admin: get all comments
router.get('/', verifyToken, isAdmin, getAllComments);

router.get('/post/:postId', getByPost);
router.post('/post/:postId', optionalAuth, create);
router.delete('/:id', verifyToken, deleteComment);

export default router;
