import { Comment, User, Post } from '../models/index.js';

// Admin: get all comments across all posts
export const getAllComments = async (req, res, next) => {
  try {
    const comments = await Comment.findAll({
      include: [
        { model: User, attributes: ['id', 'username'], required: false },
        { model: Post, attributes: ['id', 'title', 'slug'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    const formatted = comments.map(c => {
      const comment = c.toJSON();
      comment.displayName = comment.User ? comment.User.username : (comment.guestName || 'Anonymous');
      return comment;
    });

    res.json(formatted);
  } catch (error) { next(error); }
};
export const getByPost = async (req, res, next) => {
  try {
    const comments = await Comment.findAll({
      where: { postId: req.params.postId, parentId: null },
      include: [
        { model: User, attributes: ['id', 'username', 'avatar'], required: false },
        { 
          model: Comment, 
          as: 'replies',
          include: [{ model: User, attributes: ['id', 'username', 'avatar'], required: false }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Format comments to show guestName when no User
    const formatted = comments.map(c => {
      const comment = c.toJSON();
      comment.displayName = comment.User ? comment.User.username : (comment.guestName || 'Anonymous');
      if (comment.replies) {
        comment.replies = comment.replies.map(r => ({
          ...r,
          displayName: r.User ? r.User.username : (r.guestName || 'Anonymous')
        }));
      }
      return comment;
    });

    res.json(formatted);
  } catch (error) { next(error); }
};

export const create = async (req, res, next) => {
  try {
    const { content, parentId, guestName, guestEmail } = req.body;
    
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Comment content is required' });
    }

    // If not logged in, guestName is required
    if (!req.user && (!guestName || !guestName.trim())) {
      return res.status(400).json({ message: 'Name is required for guest comments' });
    }

    const comment = await Comment.create({
      content: content.trim(),
      postId: req.params.postId,
      userId: req.user ? req.user.id : null,
      guestName: req.user ? null : guestName.trim(),
      guestEmail: req.user ? null : (guestEmail ? guestEmail.trim() : null),
      parentId: parentId || null
    });

    // Return with display info
    const result = comment.toJSON();
    result.displayName = req.user ? req.user.username : guestName.trim();
    
    res.status(201).json(result);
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
