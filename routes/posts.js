import express from 'express';
import { getAllPosts, getPostBySlug, createPost, updatePost, deletePost, searchPosts } from '../controllers/postController.js';
import { verifyToken, isAdmin, isAuthor } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getAllPosts);
router.get('/search', searchPosts);
router.get('/:slug', getPostBySlug);

// Protected routes
router.post('/', verifyToken, isAuthor, createPost);
router.put('/:id', verifyToken, isAuthor, updatePost);
router.delete('/:id', verifyToken, isAdmin, deletePost);

export default router;
