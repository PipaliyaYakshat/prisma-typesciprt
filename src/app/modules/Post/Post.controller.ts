import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';
import { postService } from './Post.service';

const createPost = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await postService.createPost(req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Post created successfully',
    data: result,
  });
});

const getAllPosts = catchAsync(async (_req, res) => {
  const result = await postService.getAllPosts();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Posts retrieved successfully',
    data: result,
  });
});

const getJobPosts = catchAsync(async (_req, res) => {
  const result = await postService.getJobPosts();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Job posts retrieved successfully',
    data: result,
  });
});

const getMyPosts = catchAsync(async (req: AuthenticatedRequest, res) => {
  const result = await postService.getPostsByUserId(req.user!.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'My posts retrieved successfully',
    data: result,
  });
});

const getPostsByUserId = catchAsync(async (req, res) => {
  const result = await postService.getPostsByUserId(req.params.userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User posts retrieved successfully',
    data: result,
  });
});

const getPostById = catchAsync(async (req, res) => {
  const result = await postService.getPostById(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Post retrieved successfully',
    data: result,
  });
});

const updatePost = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await postService.updatePost(req.params.id, req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Post updated successfully',
    data: result,
  });
});

const deletePost = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await postService.deletePost(req.params.id, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Post deleted successfully',
    data: result,
  });
});

export const PostController = {
  createPost,
  getAllPosts,
  getJobPosts,
  getMyPosts,
  getPostsByUserId,
  getPostById,
  updatePost,
  deletePost,
};


