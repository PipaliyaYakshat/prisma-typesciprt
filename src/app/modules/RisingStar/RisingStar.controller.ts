import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';
import { risingStarService } from './RisingStar.service';

const createRisingStar = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await risingStarService.createRisingStar(req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Rising star created successfully',
    data: result,
  });
});

const getAllRisingStars = catchAsync(async (req, res) => {
  const result = await risingStarService.getAllRisingStars({
    studentId: (req.query.studentId as string) || undefined,
    schoolId: (req.query.schoolId as string) || undefined,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rising stars retrieved successfully',
    data: result,
  });
});

const getRisingStarById = catchAsync(async (req, res) => {
  const result = await risingStarService.getRisingStarById(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rising star retrieved successfully',
    data: result,
  });
});

const updateRisingStar = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await risingStarService.updateRisingStar(req.params.id, req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rising star updated successfully',
    data: result,
  });
});

const deleteRisingStar = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await risingStarService.deleteRisingStar(req.params.id, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rising star deleted successfully',
    data: result,
  });
});

export const RisingStarController = {
  createRisingStar,
  getAllRisingStars,
  getRisingStarById,
  updateRisingStar,
  deleteRisingStar,
};

