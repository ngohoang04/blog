import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Project = sequelize.define('Project', {
  name: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT },
  link: { type: DataTypes.STRING },
  thumbnail: { type: DataTypes.STRING },
  displayOrder: { type: DataTypes.INTEGER, defaultValue: 0 }
});

export default Project;
