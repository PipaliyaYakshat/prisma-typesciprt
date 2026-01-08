import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';
import { jobApplicationService } from './JobApplication.service';

const createApplication = catchAsync(async (req: AuthenticatedRequest, res) => {
	const requester = { id: req.user!.id, role: req.user!.role };
	const result = await jobApplicationService.createApplication(req.body, requester);
	sendResponse(res, {
		statusCode: httpStatus.CREATED,
		success: true,
		message: 'Application submitted successfully',
		data: result,
	});
});

const getAllApplications = catchAsync(async (req: AuthenticatedRequest, res) => {
	const requester = { id: req.user!.id, role: req.user!.role };
	const result = await jobApplicationService.getAllApplications(requester, {
		postId: (req.query.postId as string) || undefined,
		candidateId: (req.query.candidateId as string) || undefined,
	});
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: 'Applications retrieved successfully',
		data: result,
	});
});

const getMyApplications = catchAsync(async (req: AuthenticatedRequest, res) => {
	const requester = { id: req.user!.id, role: req.user!.role };
	const result = await jobApplicationService.getMyApplications(requester);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: 'Applications retrieved successfully',
		data: result,
	});
});

const getApplicationsByPost = catchAsync(async (req: AuthenticatedRequest, res) => {
	const requester = { id: req.user!.id, role: req.user!.role };
	const result = await jobApplicationService.getApplicationsByPost(req.params.postId, requester);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: 'Applications retrieved successfully',
		data: result,
	});
});

const getApplicationById = catchAsync(async (req: AuthenticatedRequest, res) => {
	const requester = { id: req.user!.id, role: req.user!.role };
	const result = await jobApplicationService.getApplicationById(req.params.id, requester);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: 'Application retrieved successfully',
		data: result,
	});
});

const updateApplication = catchAsync(async (req: AuthenticatedRequest, res) => {
	const requester = { id: req.user!.id, role: req.user!.role };
	const result = await jobApplicationService.updateApplication(req.params.id, req.body, requester);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: 'Application updated successfully',
		data: result,
	});
});

const deleteApplication = catchAsync(async (req: AuthenticatedRequest, res) => {
	const requester = { id: req.user!.id, role: req.user!.role };
	const result = await jobApplicationService.deleteApplication(req.params.id, requester);
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: 'Application deleted successfully',
		data: result,
	});
});

export const JobApplicationController = {
	createApplication,
	getAllApplications,
	getMyApplications,
	getApplicationsByPost,
	getApplicationById,
	updateApplication,
	deleteApplication,
};


