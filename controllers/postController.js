import { sequelize, Post, User, Category, Tag } from '../models/index.js';
import { Op } from 'sequelize';

export const getAllPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    let where = {};
    
    // Default: only published posts
    // If admin explicitly requests drafts (via includeDrafts or status query), allow it
    if (req.query.includeDrafts === 'true' || req.query.status) {
      if (!req.user || req.user.role === 'reader') {
        where.status = 'published'; // Unauthorized users still only see published
      } else if (req.query.status) {
        where.status = req.query.status;
      }
      // If includeDrafts=true and user is admin, don't set where.status (so it returns all)
    } else {
      where.status = 'published'; // Public endpoints (homepage) always see published only
    }

    // Optional keyword search (used by the Stories page search box)
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    if (search) {
      const pattern = `%${search}%`;
      where[Op.or] = [
        { title: { [Op.like]: pattern } },
        { titleAlt: { [Op.like]: pattern } },
        { excerpt: { [Op.like]: pattern } },
        { excerptAlt: { [Op.like]: pattern } },
        { content: { [Op.like]: pattern } },
        { contentAlt: { [Op.like]: pattern } }
      ];
    }

    let categoryInclude = { model: Category, through: { attributes: [] } };
    if (req.query.category) {
      // Support both slug (lowercase) and name (capitalized)
      categoryInclude.where = {
        [Op.or]: [
          { slug: req.query.category.toLowerCase() },
          { name: req.query.category }
        ]
      };
    }

    const { count, rows } = await Post.findAndCountAll({
      where,
      include: [
        { model: User, attributes: ['id', 'username', 'avatar'] },
        categoryInclude,
        { model: Tag, through: { attributes: [] } }
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
      distinct: true
    });
    
    res.json({ total: count, pages: Math.ceil(count / limit), currentPage: page, posts: rows });
  } catch (error) { next(error); }
};

export const getPostBySlug = async (req, res, next) => {
  try {
    const post = await Post.findOne({
      where: { slug: req.params.slug },
      include: [
        { model: User, attributes: ['id', 'username', 'avatar', 'bio'] },
        { model: Category, through: { attributes: [] } },
        { model: Tag, through: { attributes: [] } }
      ]
    });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    
    await post.increment('viewCount');
    res.json(post);
  } catch (error) { next(error); }
};

// Get post by ID (for admin editing)
export const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findByPk(req.params.id, {
      include: [
        { model: User, attributes: ['id', 'username', 'avatar'] },
        { model: Category, through: { attributes: [] } },
        { model: Tag, through: { attributes: [] } }
      ]
    });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (error) { next(error); }
};

// Helper: find or create category by name
const findOrCreateCategory = async (categoryName) => {
  if (!categoryName) return null;
  const [category] = await Category.findOrCreate({
    where: { name: categoryName },
    defaults: { name: categoryName }
  });
  return category;
};

export const createPost = async (req, res, next) => {
  try {
    const { title, content, excerpt, thumbnail, status, readTime, category, categories, tags, originalLang, titleAlt, contentAlt, excerptAlt } = req.body;
    const post = await Post.create({
      title, content, excerpt, thumbnail, status, readTime, userId: req.user.id,
      originalLang, titleAlt, contentAlt, excerptAlt
    });
    
    // Handle category - support both single string "category" and array "categories"
    if (category && typeof category === 'string') {
      const cat = await findOrCreateCategory(category);
      if (cat) await post.setCategories([cat.id]);
    } else if (categories && categories.length > 0) {
      await post.setCategories(categories);
    }

    if (tags && tags.length > 0) {
      await post.setTags(tags);
    }
    
    // Return post with associations
    const fullPost = await Post.findByPk(post.id, {
      include: [
        { model: User, attributes: ['id', 'username', 'avatar'] },
        { model: Category, through: { attributes: [] } },
        { model: Tag, through: { attributes: [] } }
      ]
    });
    
    res.status(201).json(fullPost);
  } catch (error) { next(error); }
};

export const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    
    const { title, content, excerpt, thumbnail, status, readTime, category, categories, tags, originalLang, titleAlt, contentAlt, excerptAlt } = req.body;
    await post.update({ title, content, excerpt, thumbnail, status, readTime, originalLang, titleAlt, contentAlt, excerptAlt });

    // Optional: admins can set the displayed publish date (stored as createdAt,
    // which Sequelize does not let post.update() change).
    const { publishedAt } = req.body;
    if (publishedAt && req.user?.role === 'admin') {
      const date = new Date(publishedAt);
      if (Number.isNaN(date.getTime())) return res.status(400).json({ message: 'Invalid publishedAt date' });
      await sequelize.getQueryInterface().bulkUpdate(Post.getTableName(), { createdAt: date }, { id: post.id });
    }
    
    // Handle category - support both single string and array
    if (category && typeof category === 'string') {
      const cat = await findOrCreateCategory(category);
      if (cat) await post.setCategories([cat.id]);
    } else if (categories) {
      await post.setCategories(categories);
    }

    if (tags) await post.setTags(tags);
    
    // Return post with associations
    const fullPost = await Post.findByPk(post.id, {
      include: [
        { model: User, attributes: ['id', 'username', 'avatar'] },
        { model: Category, through: { attributes: [] } },
        { model: Tag, through: { attributes: [] } }
      ]
    });
    
    res.json(fullPost);
  } catch (error) { next(error); }
};

export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    await post.destroy();
    res.json({ message: 'Post deleted' });
  } catch (error) { next(error); }
};

export const searchPosts = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    
    const posts = await Post.findAll({
      where: {
        status: 'published',
        [Op.or]: [
          { title: { [Op.like]: `%${q}%` } },
          { content: { [Op.like]: `%${q}%` } }
        ]
      },
      include: [
        { model: User, attributes: ['id', 'username'] },
        { model: Category, through: { attributes: [] } }
      ]
    });
    res.json(posts);
  } catch (error) { next(error); }
};
