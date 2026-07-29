import { Post, User, Category, Tag } from '../models/index.js';
import { Op } from 'sequelize';

export const getAllPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    let where = {};
    if (!req.user || req.user.role === 'reader') {
      where.status = 'published';
    }
    
    if (req.query.status && req.user && req.user.role !== 'reader') {
      where.status = req.query.status;
    }

    let categoryInclude = { model: Category, through: { attributes: [] } };
    if (req.query.category) {
      categoryInclude.where = { slug: req.query.category };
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

export const createPost = async (req, res, next) => {
  try {
    const { title, content, excerpt, thumbnail, status, readTime, categories, tags } = req.body;
    const post = await Post.create({
      title, content, excerpt, thumbnail, status, readTime, userId: req.user.id
    });
    
    if (categories && categories.length > 0) {
      await post.setCategories(categories);
    }
    if (tags && tags.length > 0) {
      await post.setTags(tags);
    }
    
    res.status(201).json(post);
  } catch (error) { next(error); }
};

export const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    
    const { title, content, excerpt, thumbnail, status, readTime, categories, tags } = req.body;
    await post.update({ title, content, excerpt, thumbnail, status, readTime });
    
    if (categories) await post.setCategories(categories);
    if (tags) await post.setTags(tags);
    
    res.json(post);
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
