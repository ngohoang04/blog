import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Comment = sequelize.define('Comment', {
  content: { type: DataTypes.TEXT, allowNull: false },
  guestName: { type: DataTypes.STRING, allowNull: true },
  guestEmail: { type: DataTypes.STRING, allowNull: true }
});

export default Comment;
