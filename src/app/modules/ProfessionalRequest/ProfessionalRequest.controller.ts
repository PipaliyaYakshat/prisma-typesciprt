import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';
import { professionalRequestService } from './ProfessionalRequest.service';

const createProfessionalRequest = catchAsync(
  async (req: AuthenticatedRequest, res) => {
    const requester = { id: req.user!.id, role: req.user!.role };
    const result = await professionalRequestService.createProfessionalRequest(
      req.body,
      requester
    );
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Professional request created successfully',
      data: result,
    });
  }
);

const getProfessionalRequestList = catchAsync(async (req, res) => {
  const filters = {
    professionalId: (req.query.professionalId as string) || undefined,
    organizationId:
      ((req.query.organizationId as string) ||
        (req.query.shopId as string)) || undefined,
    status:
      (req.query.status as 'PENDING' | 'ACCEPTED' | 'DECLINED') || undefined,
  };
  const result =
    await professionalRequestService.getProfessionalRequestList(filters);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Professional requests retrieved successfully',
    data: result,
  });
});

const getMyProfessionalRequests = catchAsync(
  async (req: AuthenticatedRequest, res) => {
    const filters = {
      professionalId: req.user!.role === 'PROFESSIONAL' ? req.user!.id : undefined,
      organizationId:
        req.user!.role !== 'PROFESSIONAL' ? req.user!.id : undefined,
    };
    const result =
      await professionalRequestService.getProfessionalRequestList(filters);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Professional requests retrieved successfully',
      data: result,
    });
  }
);

const getProfessionalRequestById = catchAsync(async (req, res) => {
  const result = await professionalRequestService.getProfessionalRequestById(
    req.params.id
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Professional request retrieved successfully',
    data: result,
  });
});

const updateProfessionalRequestStatus = catchAsync(
  async (req: AuthenticatedRequest, res) => {
    const requester = { id: req.user!.id, role: req.user!.role };
    const result =
      await professionalRequestService.updateProfessionalRequestStatus(
        req.params.id,
        req.body,
        requester
      );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Professional request status updated successfully',
      data: result,
    });
  }
);

const deleteProfessionalRequest = catchAsync(
  async (req: AuthenticatedRequest, res) => {
    const requester = { id: req.user!.id, role: req.user!.role };
    const result = await professionalRequestService.deleteProfessionalRequest(
      req.params.id,
      requester
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Professional request deleted successfully',
      data: result,
    });
  }
);

export const ProfessionalRequestController = {
  createProfessionalRequest,
  getProfessionalRequestList,
  getMyProfessionalRequests,
  getProfessionalRequestById,
  updateProfessionalRequestStatus,
  deleteProfessionalRequest,
};


