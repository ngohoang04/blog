import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const SiteSetting = sequelize.define('SiteSetting', {
  key: { type: DataTypes.STRING, unique: true, allowNull: false },
  value: { type: DataTypes.TEXT('long'), allowNull: true },
  label: { type: DataTypes.STRING, allowNull: true }
});

export default SiteSetting;
