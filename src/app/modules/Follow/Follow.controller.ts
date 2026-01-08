import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';
import { followService } from './Follow.service';

const sendRequest = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await followService.sendFollowRequest(req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Follow request sent successfully',
    data: result,
  });
});

const acceptRequest = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await followService.acceptFollowRequest(req.params.id, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Follow request accepted successfully',
    data: result,
  });
});

const rejectRequest = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await followService.rejectFollowRequest(req.params.id, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Follow request rejected successfully',
    data: result,
  });
});

const getAllPendingRequests = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await followService.getAllPendingRequests(requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Pending requests retrieved successfully',
    data: result,
  });
});

const getFollowersListByUserId = catchAsync(async (req, res) => {
  const result = await followService.getFollowersListByUserId(req.params.userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Followers list retrieved successfully',
    data: result,
  });
});

const getFollowingListByUserId = catchAsync(async (req, res) => {
  const result = await followService.getFollowingListByUserId(req.params.userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Following list retrieved successfully',
    data: result,
  });
});

const getAllPendingRequestsCount = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await followService.getAllPendingRequestsCount(requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Pending requests count retrieved successfully',
    data: result,
  });
});

const getAllFollowersCount = catchAsync(async (req, res) => {
  const result = await followService.getAllFollowersCount(req.params.userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Followers count retrieved successfully',
    data: result,
  });
});

const getFollowersList = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await followService.getFollowersList(requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Followers list retrieved successfully',
    data: result,
  });
});

const getFollowingList = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await followService.getFollowingList(requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Following list retrieved successfully',
    data: result,
  });
});

const deleteFollowRequest = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await followService.deleteFollowRequest(req.params.id, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Follow request deleted successfully',
    data: result,
  });
});

export const FollowController = {
  sendRequest,
  acceptRequest,
  rejectRequest,
  getAllPendingRequests,
  getFollowersListByUserId,
  getFollowingListByUserId,
  getAllPendingRequestsCount,
  getAllFollowersCount,
  getFollowersList,
  getFollowingList,
  deleteFollowRequest,
};

