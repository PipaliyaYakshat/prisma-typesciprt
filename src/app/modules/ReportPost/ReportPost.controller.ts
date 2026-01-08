import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';
import { reportPostService } from './ReportPost.service';

const createReportPost = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await reportPostService.createReportPost(req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Report created successfully',
    data: result,
  });
});

const getReportPostById = catchAsync(async (req, res) => {
  const result = await reportPostService.getReportPostById(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Report retrieved successfully',
    data: result,
  });
});

const getAllReportsByPostId = catchAsync(async (req, res) => {
  const result = await reportPostService.getAllReportsByPostId(req.params.postId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Reports retrieved successfully',
    data: result,
  });
});

const updateReportPost = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await reportPostService.updateReportPost(req.params.id, req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Report updated successfully',
    data: result,
  });
});

const deleteReportPost = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await reportPostService.deleteReportPost(req.params.id, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Report deleted successfully',
    data: result,
  });
});

export const ReportPostController = {
  createReportPost,
  getReportPostById,
  getAllReportsByPostId,
  updateReportPost,
  deleteReportPost,
};

