import express from 'express';
import { getAllPosts, getPostBySlug, getPostById, createPost, updatePost, deletePost, searchPosts } from '../controllers/postController.js';
import { verifyToken, optionalAuth, isAdmin, isAuthor } from '../middleware/auth.js';

const router = express.Router();

// Public routes (optionalAuth so admin sees drafts too)
router.get('/', optionalAuth, getAllPosts);
router.get('/search', searchPosts);

// Admin route: get post by ID (must come before /:slug)
router.get('/id/:id', verifyToken, isAuthor, getPostById);

// Public route: get post by slug
router.get('/:slug', getPostBySlug);

// Protected routes
router.post('/', verifyToken, isAuthor, createPost);
router.put('/:id', verifyToken, isAuthor, updatePost);
router.delete('/:id', verifyToken, isAdmin, deletePost);

export default router;
