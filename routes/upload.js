import express from 'express';
import upload from '../middleware/upload.js';
import cloudinary from '../config/cloudinary.js';
import { verifyToken, isAuthor } from '../middleware/auth.js';

const router = express.Router();

// Helper: upload buffer to Cloudinary
const uploadToCloudinary = (fileBuffer, folder = 'vietnam-decoded') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        transformation: [
          { width: 1200, quality: 'auto', fetch_format: 'auto' }
        ]
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};

// Single image upload
router.post('/', verifyToken, isAuthor, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    console.log('Uploading file:', req.file.originalname, req.file.mimetype, req.file.size, 'bytes');
    const result = await uploadToCloudinary(req.file.buffer);
    console.log('Upload success:', result.secure_url);
    res.json({ url: result.secure_url });
  } catch (error) {
    console.error('Upload error:', error.message || error);
    res.status(500).json({ message: 'Upload failed: ' + (error.message || 'Unknown error') });
  }
});

// Multiple images upload (max 10)
router.post('/multiple', verifyToken, isAuthor, upload.array('images', 10), async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }

    const uploadPromises = req.files.map(file => uploadToCloudinary(file.buffer));
    const results = await Promise.all(uploadPromises);
    const urls = results.map(r => r.secure_url);

    res.json({ urls });
  } catch (error) {
    next(error);
  }
});

export default router;
