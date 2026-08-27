import sequelize from '../config/database.js';
import User from './User.js';
import Post from './Post.js';
import Category from './Category.js';
import Tag from './Tag.js';
import Comment from './Comment.js';
import Project from './Project.js';
import Contact from './Contact.js';
import SiteSetting from './SiteSetting.js';

User.hasMany(Post, { foreignKey: 'userId' });
Post.belongsTo(User, { foreignKey: 'userId' });

Post.belongsToMany(Category, { through: 'PostCategories' });
Category.belongsToMany(Post, { through: 'PostCategories' });

Post.belongsToMany(Tag, { through: 'PostTags' });
Tag.belongsToMany(Post, { through: 'PostTags' });

Post.hasMany(Comment, { foreignKey: 'postId' });
Comment.belongsTo(Post, { foreignKey: 'postId' });

User.hasMany(Comment, { foreignKey: { name: 'userId', allowNull: true } });
Comment.belongsTo(User, { foreignKey: { name: 'userId', allowNull: true } });

Comment.hasMany(Comment, { as: 'replies', foreignKey: 'parentId' });
Comment.belongsTo(Comment, { as: 'parent', foreignKey: 'parentId' });

export { sequelize, User, Post, Category, Tag, Comment, Project, Contact, SiteSetting };
