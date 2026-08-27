import express from 'express';
import { translateText } from '../utils/translate.js';
import { verifyToken, isAuthor } from '../middleware/auth.js';

const router = express.Router();

router.post('/', verifyToken, isAuthor, async (req, res, next) => {
  try {
    const { text, from, to } = req.body;
    if (!text) return res.json({ translatedText: '' });
    
    // Support translation of multiple fields (title, excerpt, content) at once
    if (typeof text === 'object') {
      const result = {};
      for (const [key, val] of Object.entries(text)) {
        if (val) {
          result[key] = await translateText(val, from, to);
        } else {
          result[key] = '';
        }
      }
      return res.json({ translatedText: result });
    }
    
    // Single string translation
    const translated = await translateText(text, from, to);
    res.json({ translatedText: translated });
  } catch (error) {
    console.error('Translation error:', error);
    res.status(500).json({ message: 'Translation failed', error: error.message });
  }
});

export default router;
