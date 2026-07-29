import express from 'express';
import upload from '../middleware/upload.js';
import { verifyToken, isAuthor } from '../middleware/auth.js';

const router = express.Router();

router.post('/', verifyToken, isAuthor, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  res.json({ url: `/uploads/${req.file.filename}` });
});

router.post('/multiple', verifyToken, isAuthor, upload.array('images', 10), (req, res) => {
  if (!req.files || req.files.length === 0) return res.status(400).json({ message: 'No files uploaded' });
  const urls = req.files.map(file => `/uploads/${file.filename}`);
  res.json({ urls });
});

export default router;
