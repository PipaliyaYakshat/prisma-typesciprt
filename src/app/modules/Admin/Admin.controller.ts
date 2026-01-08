import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { adminService } from "./Admin.service";
import { AuthenticatedRequest } from "../../middlewares/auth";

const softDeleteUser = catchAsync(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;

  const result = await adminService.softDeleteUserById(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User deleted successfully",
    data: result,
  });
});

const blockUser = catchAsync(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;

  const result = await adminService.blockUserById(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User blocked successfully",
    data: result,
  });
});

const getAdminById = catchAsync(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;

  const result = await adminService.findAdminById(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Admin retrieved successfully",
    data: result,
  });
});

const updateAdmin = catchAsync(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const payload = req.body;

  const result = await adminService.updateAdminById(id, payload);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Admin updated successfully",
    data: result,
  });
});

const deleteAdmin = catchAsync(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;

  const result = await adminService.deleteAdminById(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Admin deleted successfully",
    data: result,
  });
});

const getPostAnalysis = catchAsync(async (req: AuthenticatedRequest, res) => {
   const query=req.query
  const result = await adminService.getPostAnalysis(query);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Post analysis retrieved successfully",
    data: result,
  });
});

const getUserSummary = catchAsync(async (req: AuthenticatedRequest, res) => {
  const result = await adminService.getUserSummary();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "User summary retrieved successfully",
    data: result,
  });
});

export const AdminController = {
  softDeleteUser,
  blockUser,
  getPostAnalysis,
  getUserSummary,
  getAdminById,
  updateAdmin,
  deleteAdmin,
};

