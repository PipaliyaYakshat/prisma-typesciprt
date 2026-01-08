import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';
import { likeService } from './Like.service';

const toggleLike = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id };
  const { postId } = req.params;
  const result = await likeService.toggleLike(postId, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: result.liked ? 'Post liked' : 'Like removed',
    data: result,
  });
});

const getAllMyLikeIds = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id };
  const result = await likeService.getAllMyLikeIds(requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'My liked post ids retrieved successfully',
    data: result,
  });
});

const getLikeByPostId = catchAsync(async (req, res) => {
  const { postId } = req.params;
  const result = await likeService.getLikeByPostId(postId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Post likes retrieved successfully',
    data: result,
  });
});

export const LikeController = {
  toggleLike,
  getAllMyLikeIds,
  getLikeByPostId,
};


