import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';
import { resumeService } from './Resume.service';

const createResume = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await resumeService.createResume(req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Resume created successfully',
    data: result,
  });
});

const getResumeList = catchAsync(async (req, res) => {
  const result = await resumeService.getResumeList({
    userId: (req.query.userId as string) || undefined,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Resumes retrieved successfully',
    data: result,
  });
});

const getResumeByUserId = catchAsync(async (req, res) => {
  const result = await resumeService.getResumeByUserId(req.params.userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Resume retrieved successfully',
    data: result,
  });
});

const getMyResume = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await resumeService.getMyResume(requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Resume retrieved successfully',
    data: result,
  });
});

const getResumeById = catchAsync(async (req, res) => {
  const result = await resumeService.getResumeById(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Resume retrieved successfully',
    data: result,
  });
});

const updateResume = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await resumeService.updateResume(req.params.id, req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Resume updated successfully',
    data: result,
  });
});

const deleteResume = catchAsync(async (req: AuthenticatedRequest, res) => {
  const result = await resumeService.deleteResume(req.params.id, {
    id: req.user!.id,
    role: req.user!.role,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Resume deleted successfully',
    data: result,
  });
});

export const ResumeController = {
  createResume,
  getResumeList,
  getResumeByUserId,
  getMyResume,
  getResumeById,
  updateResume,
  deleteResume,
};


