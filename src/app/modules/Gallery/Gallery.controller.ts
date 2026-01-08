import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';
import { galleryService } from './Gallery.service';

const createGallery = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await galleryService.createGallery(req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Gallery item created successfully',
    data: result,
  });
});

const getAllGalleries = catchAsync(async (req, res) => {
  const result = await galleryService.getAllGalleries({
    userId: (req.query.userId as string) || undefined,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Gallery items retrieved successfully',
    data: result,
  });
});

const getMyGalleries = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await galleryService.getMyGalleries(requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Gallery items retrieved successfully',
    data: result,
  });
});

const getAllGalleriesByUserId = catchAsync(async (req, res) => {
  const result = await galleryService.getAllGalleriesByUserId(req.params.userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Gallery items retrieved successfully',
    data: result,
  });
});

const getGalleryById = catchAsync(async (req, res) => {
  const result = await galleryService.getGalleryById(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Gallery item retrieved successfully',
    data: result,
  });
});

const updateGallery = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await galleryService.updateGallery(req.params.id, req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Gallery item updated successfully',
    data: result,
  });
});

const deleteGallery = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await galleryService.deleteGallery(req.params.id, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Gallery item deleted successfully',
    data: result,
  });
});

export const GalleryController = {
  createGallery,
  getAllGalleries,
  getMyGalleries,
  getAllGalleriesByUserId,
  getGalleryById,
  updateGallery,
  deleteGallery,
};

