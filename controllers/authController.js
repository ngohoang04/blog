import { User } from '../models/index.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const user = await User.create({ username, email, password });
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
    res.status(201).json({ token, user: { id: user.id, username, email, role: user.role } });
  } catch (error) { next(error); }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
    res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role } });
  } catch (error) { next(error); }
};

export const getProfile = async (req, res, next) => {
  res.json({ user: { id: req.user.id, username: req.user.username, email: req.user.email, role: req.user.role, avatar: req.user.avatar, bio: req.user.bio } });
};

export const updateProfile = async (req, res, next) => {
  try {
    const { username, bio, avatar } = req.body;
    await req.user.update({ username, bio, avatar });
    res.json({ message: 'Profile updated successfully' });
  } catch (error) { next(error); }
};
