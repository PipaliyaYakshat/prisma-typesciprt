import httpStatus from 'http-status';
import { Request, Response } from 'express';
import { subscriptionPlanService } from './SubscriptionPlan.service';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';

type RequestWithUser = Request & { user?: { id?: string } };


const createSubscriptionPlan = catchAsync(async (req: Request, res: Response) => {
  const result = await subscriptionPlanService.createIntoDb(req.body);
  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'SubscriptionPlan created successfully',
    data: result,
  });
});

const getSubscriptionPlanList = catchAsync(async (req: Request, res: Response) => {
  const result = await subscriptionPlanService.getListFromDb();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'SubscriptionPlan list retrieved successfully',
    data: result,
  });
});

const getSubscriptionPlanById = catchAsync(async (req: Request, res: Response) => {
  const result = await subscriptionPlanService.getByIdFromDb(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'SubscriptionPlan details retrieved successfully',
    data: result,
  });
});

const updateSubscriptionPlan = catchAsync(async (req: Request, res: Response) => {
  const result = await subscriptionPlanService.updateIntoDb(req.params.id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'SubscriptionPlan updated successfully',
    data: result,
  });
});

const deleteSubscriptionPlan = catchAsync(async (req: Request, res: Response) => {
  const result = await subscriptionPlanService.deleteItemFromDb(req.params.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'SubscriptionPlan deleted successfully',
    data: result,
  });
});
const getSubscriptionsBaseUser = catchAsync(async (req: RequestWithUser, res: Response) => {
  if (!req.user || !req.user.id) {
    sendResponse(res, {
      statusCode: httpStatus.UNAUTHORIZED,
      success: false,
      message: 'Unauthorized: user not found in request',
    });
    return;
  }

  const result = await subscriptionPlanService.getSubscriptionsBaseUser(req.user.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User subscriptions retrieved successfully',
    data: result,
  });
});

const buySubscription = catchAsync(async (req: RequestWithUser, res: Response) => {
  if (!req.user || !req.user.id) {
    sendResponse(res, {
      statusCode: httpStatus.UNAUTHORIZED,
      success: false,
      message: 'Unauthorized: user not found in request',
    });
    return;
  }

  const result = await subscriptionPlanService.buySubscription(req.user.id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Subscription purchased successfully',
    data: result,
  });
});

export const SubscriptionPlanController = {
  createSubscriptionPlan,
  getSubscriptionPlanList,
  getSubscriptionPlanById,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  getSubscriptionsBaseUser,
  buySubscription
};