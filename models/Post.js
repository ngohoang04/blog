import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import slugify from 'slugify';

const Post = sequelize.define('Post', {
  title: { type: DataTypes.STRING, allowNull: false },
  slug: { type: DataTypes.STRING, unique: true },
  content: { type: DataTypes.TEXT('long'), allowNull: false },
  excerpt: { type: DataTypes.TEXT },
  thumbnail: { type: DataTypes.TEXT },
  status: { type: DataTypes.ENUM('draft', 'published'), defaultValue: 'draft' },
  readTime: { type: DataTypes.STRING },
  viewCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  // Translation fields
  originalLang: { type: DataTypes.STRING(2), defaultValue: 'en' },  // 'en' or 'vi'
  titleAlt: { type: DataTypes.STRING, allowNull: true },
  contentAlt: { type: DataTypes.TEXT('long'), allowNull: true },
  excerptAlt: { type: DataTypes.TEXT, allowNull: true }
}, {
  hooks: {
    beforeValidate: (post) => {
      if (post.title && !post.slug) {
        post.slug = slugify(post.title, { lower: true, strict: true }) + '-' + Math.floor(Math.random() * 1000);
      }
    }
  }
});

export default Post;
