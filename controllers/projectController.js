import { Project } from '../models/index.js';

export const getAll = async (req, res, next) => {
  try {
    const projects = await Project.findAll({ order: [['displayOrder', 'ASC']] });
    res.json(projects);
  } catch (error) { next(error); }
};

export const getById = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Not found' });
    res.json(project);
  } catch (error) { next(error); }
};

export const create = async (req, res, next) => {
  try {
    const project = await Project.create(req.body);
    res.status(201).json(project);
  } catch (error) { next(error); }
};

export const update = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Not found' });
    await project.update(req.body);
    res.json(project);
  } catch (error) { next(error); }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Not found' });
    await project.destroy();
    res.json({ message: 'Deleted' });
  } catch (error) { next(error); }
};
