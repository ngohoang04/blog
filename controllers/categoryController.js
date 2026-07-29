import { Category, Post } from '../models/index.js';

export const getAll = async (req, res, next) => {
  try {
    const categories = await Category.findAll();
    res.json(categories);
  } catch (error) { next(error); }
};

export const getById = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: 'Not found' });
    res.json(category);
  } catch (error) { next(error); }
};

export const create = async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json(category);
  } catch (error) { next(error); }
};

export const update = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: 'Not found' });
    await category.update(req.body);
    res.json(category);
  } catch (error) { next(error); }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: 'Not found' });
    await category.destroy();
    res.json({ message: 'Deleted' });
  } catch (error) { next(error); }
};

export const getPostsByCategory = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id, {
      include: [{
        model: Post,
        where: { status: 'published' },
        through: { attributes: [] }
      }]
    });
    if (!category) return res.status(404).json({ message: 'Not found' });
    res.json(category.Posts);
  } catch (error) { next(error); }
};
