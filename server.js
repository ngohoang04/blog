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
import settingsRoutes from './routes/settings.js';
import translateRoutes from './routes/translate.js';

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

// Thêm production URLs nếu có (tự động loại bỏ dấu / ở cuối nếu lỡ nhập thừa)
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL.replace(/\/$/, ''));
}

if (process.env.PREVIEW_URL) {
  allowedOrigins.push(process.env.PREVIEW_URL);
}

app.use(cors({
  origin: function (origin, callback) {
    // Cho phép requests không có origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);

    try {
      const hostname = new URL(origin).hostname;
      // Cho phép nếu nằm trong allowedOrigins HOẶC là bất kỳ domain Vercel nào (*.vercel.app)
      if (allowedOrigins.includes(origin) || hostname.endsWith('.vercel.app')) {
        return callback(null, true);
      }
    } catch (e) {
      // Bỏ qua lỗi nếu origin không phải URL hợp lệ
    }

    callback(new Error('Not allowed by CORS'));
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
app.use('/api/settings', apiLimiter, settingsRoutes);
app.use('/api/translate', apiLimiter, translateRoutes);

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

// Add new columns BEFORE sync (TiDB doesn't support alter sync)
async function migrateDatabase() {
  // Helper: add column only if table exists and column doesn't
  async function addCol(table, col, type) {
    try {
      const [rows] = await sequelize.query(
        `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='${table}' AND COLUMN_NAME='${col}'`
      );
      if (rows.length === 0) {
        await sequelize.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${col}\` ${type}`);
        console.log(`  Added ${table}.${col}`);
      }
    } catch (e) {
      // Table might not exist yet — sync will create it
    }
  }

  console.log('Running migrations...');
  
  // Comments: guest fields
  await addCol('Comments', 'guestName', 'VARCHAR(255) NULL');
  await addCol('Comments', 'guestEmail', 'VARCHAR(255) NULL');
  
  // Posts: translation fields
  await addCol('Posts', 'originalLang', "VARCHAR(2) DEFAULT 'en'");
  await addCol('Posts', 'titleAlt', 'VARCHAR(255) NULL');
  await addCol('Posts', 'contentAlt', 'LONGTEXT NULL');
  await addCol('Posts', 'excerptAlt', 'TEXT NULL');
  
  // Projects: thumbnail too short for long URLs
  try {
    await sequelize.query('ALTER TABLE `Projects` MODIFY COLUMN `thumbnail` TEXT NULL');
    console.log('  Projects.thumbnail → TEXT');
  } catch (e) {}
  
  // Posts: thumbnail too short for long URLs  
  try {
    await sequelize.query('ALTER TABLE `Posts` MODIFY COLUMN `thumbnail` TEXT NULL');
    console.log('  Posts.thumbnail → TEXT');
  } catch (e) {}
  
  console.log('Migrations done.');
}

// Run migration FIRST, then sync (so Sequelize doesn't fail on unknown columns)
migrateDatabase().then(() => {
  return sequelize.sync();
}).then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Unable to start:', err);
});
