import { Comment, User } from '../models/index.js';

export const getByPost = async (req, res, next) => {
  try {
    const comments = await Comment.findAll({
      where: { postId: req.params.postId, parentId: null },
      include: [
        { model: User, attributes: ['id', 'username', 'avatar'] },
        { 
          model: Comment, 
          as: 'replies',
          include: [{ model: User, attributes: ['id', 'username', 'avatar'] }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(comments);
  } catch (error) { next(error); }
};

export const create = async (req, res, next) => {
  try {
    const { content, parentId } = req.body;
    const comment = await Comment.create({
      content,
      postId: req.params.postId,
      userId: req.user.id,
      parentId: parentId || null
    });
    res.status(201).json(comment);
  } catch (error) { next(error); }
};

export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Not found' });
    
    if (req.user.role !== 'admin' && comment.userId !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    await comment.destroy();
    res.json({ message: 'Deleted' });
  } catch (error) { next(error); }
};
