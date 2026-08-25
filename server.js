import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { sequelize, Post, Category, Project } from './models/index.js';
import errorHandler from './middleware/errorHandler.js';

import authRoutes from './routes/auth.js';
import postRoutes from './routes/posts.js';
import categoryRoutes from './routes/categories.js';
import projectRoutes from './routes/projects.js';
import commentRoutes from './routes/comments.js';
import contactRoutes from './routes/contact.js';
import uploadRoutes from './routes/upload.js';

dotenv.config();

const app = express();

// ===== Security Headers =====
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }, // Cho phép load ảnh từ Cloudinary
}));

// ===== Rate Limiting =====
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 phút
  max: 100,                   // Tối đa 100 request / 15 phút / IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,                    // Login/register chỉ 10 lần / 15 phút
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts, please try again later.' }
});

// ===== CORS =====
const allowedOrigins = [
  'http://localhost:5173',            // Dev
  'http://localhost:4173',            // Vite preview
];

// Thêm production URLs nếu có
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(cors({
  origin: function (origin, callback) {
    // Cho phép requests không có origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ===== Health Check (cho Render/Railway kiểm tra) =====
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ===== Routes =====
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/posts', apiLimiter, postRoutes);
app.use('/api/categories', apiLimiter, categoryRoutes);
app.use('/api/projects', apiLimiter, projectRoutes);
app.use('/api/comments', apiLimiter, commentRoutes);
app.use('/api/contact', apiLimiter, contactRoutes);
app.use('/api/upload', apiLimiter, uploadRoutes);

app.get('/api/stats', apiLimiter, async (req, res, next) => {
  try {
    const postCount = await Post.count({ where: { status: 'published' } });
    const categoryCount = await Category.count();
    const projectCount = await Project.count();
    res.json({ posts: postCount, categories: categoryCount, projects: projectCount });
  } catch (error) { next(error); }
});

// ===== Error Handler =====
app.use(errorHandler);

// ===== Start Server =====
const PORT = process.env.PORT || 5000;

// Manually add new columns if they don't exist (TiDB doesn't support alter sync)
async function migrateDatabase() {
  const qi = sequelize.getQueryInterface();
  const commentCols = await qi.describeTable('Comments').catch(() => null);
  if (commentCols && !commentCols.guestName) {
    console.log('Adding guestName/guestEmail columns to Comments...');
    await qi.addColumn('Comments', 'guestName', { type: 'VARCHAR(255)', allowNull: true }).catch(() => {});
    await qi.addColumn('Comments', 'guestEmail', { type: 'VARCHAR(255)', allowNull: true }).catch(() => {});
    console.log('Columns added.');
  }
}

sequelize.sync().then(async () => {
  await migrateDatabase().catch(err => console.log('Migration note:', err.message));
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Unable to connect to the database:', err);
});
