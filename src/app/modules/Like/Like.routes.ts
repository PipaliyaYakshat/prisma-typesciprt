import express from 'express';
import { authenticate } from '../../middlewares/auth';
import { LikeController } from './Like.controller';

const router = express.Router();

router.post('/:postId', authenticate, LikeController.toggleLike);

router.get('/my', authenticate, LikeController.getAllMyLikeIds);

router.get('/:postId', authenticate, LikeController.getLikeByPostId);

export const likeRoutes = router;


