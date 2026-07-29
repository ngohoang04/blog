import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import slugify from 'slugify';

const Tag = sequelize.define('Tag', {
  name: { type: DataTypes.STRING, allowNull: false },
  slug: { type: DataTypes.STRING, unique: true }
}, {
  hooks: {
    beforeValidate: (tag) => {
      if (tag.name && !tag.slug) {
        tag.slug = slugify(tag.name, { lower: true, strict: true });
      }
    }
  }
});

export default Tag;
