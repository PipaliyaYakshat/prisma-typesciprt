import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';
import { reportUserService } from './ReportUser.service';

const createReportUser = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await reportUserService.createReportUser(req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'User report created successfully',
    data: result,
  });
});

const getAllReportUsers = catchAsync(async (req, res) => {
  const result = await reportUserService.getAllReportUsers({
    reportedId: (req.query.reportedId as string) || undefined,
    reporterId: (req.query.reporterId as string) || undefined,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User reports retrieved successfully',
    data: result,
  });
});

const getReportUserById = catchAsync(async (req, res) => {
  const result = await reportUserService.getReportUserById(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User report retrieved successfully',
    data: result,
  });
});

const updateReportUser = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await reportUserService.updateReportUser(req.params.id, req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User report updated successfully',
    data: result,
  });
});

const deleteReportUser = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await reportUserService.deleteReportUser(req.params.id, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User report deleted successfully',
    data: result,
  });
});

export const ReportUserController = {
  createReportUser,
  getAllReportUsers,
  getReportUserById,
  updateReportUser,
  deleteReportUser,
};

