import express from 'express';
import { authenticate } from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { CommentController } from './Comment.controller';
import { CommentValidation } from './Comment.validation';

const router = express.Router();

router.post(
  '/',
  authenticate,
  validateRequest(CommentValidation.createSchema),
  CommentController.createComment
);

router.get('/:id', authenticate, CommentController.getCommentById);
router.get('/post/:postId', authenticate, CommentController.getCommentsByPostId);

router.put(
  '/:id',
  authenticate,
  validateRequest(CommentValidation.updateSchema),
  CommentController.updateComment
);

router.delete('/:id', authenticate, CommentController.deleteComment);

export const commentRoutes = router;

