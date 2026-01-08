import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { AuthenticatedRequest } from '../../middlewares/auth';
import { portfolioService } from './Portfolio.service';

const createPortfolio = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await portfolioService.createPortfolio(req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Portfolio item created successfully',
    data: result,
  });
});

const getPortfolioList = catchAsync(async (req, res) => {
  const result = await portfolioService.getPortfolioList({
    userId: (req.query.userId as string) || undefined,
    category: (req.query.category as string) || undefined,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Portfolio items retrieved successfully',
    data: result,
  });
});

const getMyPortfolioList = catchAsync(async (req: AuthenticatedRequest, res) => {
  const result = await portfolioService.getPortfolioList({ userId: req.user!.id });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Portfolio items retrieved successfully',
    data: result,
  });
});

const getPortfolioListByUserId = catchAsync(async (req, res) => {
  const result = await portfolioService.getPortfolioList({ userId: req.params.userId });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Portfolio items retrieved successfully',
    data: result,
  });
});

const getPortfolioById = catchAsync(async (req, res) => {
  const result = await portfolioService.getPortfolioById(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Portfolio item retrieved successfully',
    data: result,
  });
});

const updatePortfolio = catchAsync(async (req: AuthenticatedRequest, res) => {
  const requester = { id: req.user!.id, role: req.user!.role };
  const result = await portfolioService.updatePortfolio(req.params.id, req.body, requester);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Portfolio item updated successfully',
    data: result,
  });
});

const deletePortfolio = catchAsync(async (req: AuthenticatedRequest, res) => {
  const result = await portfolioService.deletePortfolio(req.params.id, {
    id: req.user!.id,
    role: req.user!.role,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Portfolio item deleted successfully',
    data: result,
  });
});

const makeBio = catchAsync(async (req, res) => {
  const { prompt } = req.body;
  const result = await portfolioService.makeBio(prompt);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bio suggestions generated successfully',
    data: result,
  });
});

export const PortfolioController = {
  createPortfolio,
  getPortfolioList,
  getMyPortfolioList,
  getPortfolioListByUserId,
  getPortfolioById,
  updatePortfolio,
  deletePortfolio,
  makeBio
};


