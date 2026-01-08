import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import { levelService } from './Level.service';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';

const createLevel = catchAsync(async (req: AuthenticatedRequest, res) => {
  const result = await levelService.createLevel(req.body, {
    id: req.user!.id,
    role: req.user!.role,
  });
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Level created successfully',
    data: result,
  });
});

const getLevelList = catchAsync(async (req, res) => {
  const result = await levelService.getLevelList();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Levels retrieved successfully',
    data: result,
  });
});

const getLevelById = catchAsync(async (req, res) => {
  const result = await levelService.getLevelById(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Level retrieved successfully',
    data: result,
  });
});

const updateLevel = catchAsync(async (req: AuthenticatedRequest, res) => {
  const result = await levelService.updateLevel(req.params.id, req.body, {
    id: req.user!.id,
    role: req.user!.role,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Level updated successfully',
    data: result,
  });
});

const deleteLevel = catchAsync(async (req: AuthenticatedRequest, res) => {
  const result = await levelService.deleteLevel(req.params.id, {
    id: req.user!.id,
    role: req.user!.role,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Level deleted successfully',
    data: result,
  });
});

export const LevelController = {
  createLevel,
  getLevelList,
  getLevelById,
  updateLevel,
  deleteLevel,
};