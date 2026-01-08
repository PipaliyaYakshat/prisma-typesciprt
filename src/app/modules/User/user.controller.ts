import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { userService } from "./user.services";
import { Request, Response } from "express";
import { AuthenticatedRequest } from "../../middlewares/auth";

const createUser = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.createUser(req.body);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "User registered successfully!",
    data: result,
  });
});

const getUsers = catchAsync(async (req: Request, res: Response) => {
  const { page, limit } = req.query;
  const result = await userService.getUsers({
    page: page ? Number(page) : undefined,
    limit: limit ? Number(limit) : undefined,
  });
  
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Users retrieved successfully!",
    data: result.data,
    meta: result.meta,
  });
});

const setRole = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;
  const { role } = req.body;

  if (!userId) {
    return res.status(httpStatus.UNAUTHORIZED).json({
      success: false,
      message: "User not authenticated",
    });
  }

  const result = await userService.setRole(userId, role);
  
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User role updated successfully!",
    data: result,
  });
});

const zipCodeToLatLong = catchAsync(async (req: Request, res: Response) => {
  const { zipCode } = req.query;
  const result = await userService.ZipCodeToLatLong(zipCode as string);
  
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Location data retrieved successfully!",
    data: result,
  });
});

const getLatLong = catchAsync(async (req: Request, res: Response) => {
  const { postcode } = req.query;
  const result = await userService.getLatLong(postcode as string);
  
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Location data retrieved successfully!",
    data: result,
  });
});

const toggleVisibility = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(httpStatus.UNAUTHORIZED).json({
      success: false,
      message: "User not authenticated",
    });
  }

  const result = await userService.toggleVisibility(userId);
  
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User visibility toggled successfully!",
    data: result,
  });
});

const updateProfile = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(httpStatus.UNAUTHORIZED).json({
      success: false,
      message: "User not authenticated",
    });
  }

  const result = await userService.updateProfile(userId, req.body);
  
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Profile updated successfully!",
    data: result,
  });
});

const updateOrganization = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(httpStatus.UNAUTHORIZED).json({
      success: false,
      message: "User not authenticated",
    });
  }

  const result = await userService.updateOrganization(userId, req.body);
  
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Organization updated successfully!",
    data: result,
  });
});

const getAllShop = catchAsync(async (req: Request, res: Response) => {
  const { page, limit } = req.query;
  const result = await userService.getAllShop({
    page: page ? Number(page) : undefined,
    limit: limit ? Number(limit) : undefined,
  });
  
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Shops retrieved successfully!",
    data: result.data,
    meta: result.meta,
  });
});

const getAllSchool = catchAsync(async (req: Request, res: Response) => {
  const { page, limit } = req.query;
  const result = await userService.getAllSchool({
    page: page ? Number(page) : undefined,
    limit: limit ? Number(limit) : undefined,
  });
  
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Schools retrieved successfully!",
    data: result.data,
    meta: result.meta,
  });
});

const getAllOrganization = catchAsync(async (req: Request, res: Response) => {
  const { page, limit } = req.query;
  const result = await userService.getAllOrganization({
    page: page ? Number(page) : undefined,
    limit: limit ? Number(limit) : undefined,
  });
  
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Organizations retrieved successfully!",
    data: result.data,
    meta: result.meta,
  });
});

const getStudentCountBasedOnProgress = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const requester = req.user ? { id: req.user.id, role: req.user.role } : undefined;
  const result = await userService.getStudentCountBasedOnProgress(requester);
  
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Student count by progress retrieved successfully!",
    data: result,
  });
});

const getAllStudentBySchool = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { schoolId, page, limit } = req.query;
  const requester = req.user ? { id: req.user.id, role: req.user.role } : undefined;
  const result = await userService.getAllStudentBySchool(
    {
      schoolId: schoolId as string | undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    },
    requester
  );
  
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Students by school retrieved successfully!",
    data: result.data,
    meta: result.meta,
  });
});

const getAllUserBaseOrganizations = catchAsync(async (req: Request, res: Response) => {
  const { page, limit } = req.query;
  const result = await userService.getAllUserBaseOrganizations({
    page: page ? Number(page) : undefined,
    limit: limit ? Number(limit) : undefined,
  });
  
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Users based on organizations retrieved successfully!",
    data: result.data,
    meta: result.meta,
  });
});

export const userController = {
  createUser,
  getUsers,
  setRole,
  zipCodeToLatLong,
  getLatLong,
  toggleVisibility,
  updateProfile,
  updateOrganization,
  getAllShop,
  getAllSchool,
  getAllOrganization,
  getStudentCountBasedOnProgress,
  getAllStudentBySchool,
  getAllUserBaseOrganizations,
};