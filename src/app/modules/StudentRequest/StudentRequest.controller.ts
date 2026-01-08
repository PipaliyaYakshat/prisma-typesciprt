import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';
import { studentRequestService } from './StudentRequest.service';

const createStudentRequest = catchAsync(
  async (req: AuthenticatedRequest, res) => {
    const requester = { id: req.user!.id, role: req.user!.role };
    const result = await studentRequestService.createStudentRequest(
      req.body,
      requester
    );
    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      success: true,
      message: 'Student request created successfully',
      data: result,
    });
  }
);

const getStudentRequestList = catchAsync(async (req, res) => {
  const filters = {
    studentId: (req.query.studentId as string) || undefined,
    schoolId: (req.query.schoolId as string) || undefined,
    status: (req.query.status as 'PENDING' | 'APPROVED' | 'DENIED') || undefined,
  };
  const result = await studentRequestService.getStudentRequestList(filters);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Student requests retrieved successfully',
    data: result,
  });
});

const getMyStudentRequests = catchAsync(
  async (req: AuthenticatedRequest, res) => {
    const filters = {
      studentId: req.user!.role === 'STUDENT' ? req.user!.id : undefined,
      schoolId: req.user!.role === 'SCHOOL' ? req.user!.id : undefined,
    };
    const result = await studentRequestService.getStudentRequestList(filters);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Student requests retrieved successfully',
      data: result,
    });
  }
);

const getStudentRequestById = catchAsync(async (req, res) => {
  const result = await studentRequestService.getStudentRequestById(
    req.params.id
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Student request retrieved successfully',
    data: result,
  });
});

const updateStudentRequest = catchAsync(
  async (req: AuthenticatedRequest, res) => {
    const requester = { id: req.user!.id, role: req.user!.role };
    const result = await studentRequestService.updateStudentRequest(
      req.params.id,
      req.body,
      requester
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Student request updated successfully',
      data: result,
    });
  }
);

const updateStudentRequestStatus = catchAsync(
  async (req: AuthenticatedRequest, res) => {
    const requester = { id: req.user!.id, role: req.user!.role };
    const result = await studentRequestService.updateStudentRequestStatus(
      req.params.id,
      req.body,
      requester
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Student request status updated successfully',
      data: result,
    });
  }
);

const deleteStudentRequest = catchAsync(
  async (req: AuthenticatedRequest, res) => {
    const requester = { id: req.user!.id, role: req.user!.role };
    const result = await studentRequestService.deleteStudentRequest(
      req.params.id,
      requester
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Student request deleted successfully',
      data: result,
    });
  }
);

export const StudentRequestController = {
  createStudentRequest,
  getStudentRequestList,
  getMyStudentRequests,
  getStudentRequestById,
  updateStudentRequest,
  updateStudentRequestStatus,
  deleteStudentRequest,
};

