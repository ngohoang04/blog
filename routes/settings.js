import express from 'express';
import { SiteSetting } from '../models/index.js';
import { verifyToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public: get all settings
router.get('/', async (req, res, next) => {
  try {
    const settings = await SiteSetting.findAll();
    const obj = {};
    settings.forEach(s => { obj[s.key] = s.value; });
    res.json(obj);
  } catch (error) { next(error); }
});

// Admin: update settings (batch)
router.put('/', verifyToken, isAdmin, async (req, res, next) => {
  try {
    const updates = req.body; // { key: value, ... }
    for (const [key, value] of Object.entries(updates)) {
      await SiteSetting.upsert({ key, value });
    }
    res.json({ message: 'Settings updated' });
  } catch (error) { next(error); }
});

export default router;
