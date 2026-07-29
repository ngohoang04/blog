import { Contact } from '../models/index.js';

export const create = async (req, res, next) => {
  try {
    const contact = await Contact.create(req.body);
    res.status(201).json(contact);
  } catch (error) { next(error); }
};

export const getAll = async (req, res, next) => {
  try {
    const contacts = await Contact.findAll({ order: [['createdAt', 'DESC']] });
    res.json(contacts);
  } catch (error) { next(error); }
};

export const markAsRead = async (req, res, next) => {
  try {
    const contact = await Contact.findByPk(req.params.id);
    if (!contact) return res.status(404).json({ message: 'Not found' });
    await contact.update({ isRead: true });
    res.json(contact);
  } catch (error) { next(error); }
};
