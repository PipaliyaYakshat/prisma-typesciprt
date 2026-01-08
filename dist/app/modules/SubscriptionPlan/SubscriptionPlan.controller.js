"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionPlanController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const SubscriptionPlan_service_1 = require("./SubscriptionPlan.service");
const createSubscriptionPlan = (0, catchAsync_1.default)(async (req, res) => {
    const result = await SubscriptionPlan_service_1.subscriptionPlanService.createSubscriptionPlan(req.body, {
        id: req.user.id,
        role: req.user.role,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Subscription plan created successfully',
        data: result,
    });
});
const buySubscription = (0, catchAsync_1.default)(async (req, res) => {
    const result = await SubscriptionPlan_service_1.subscriptionPlanService.buySubscription(req.params.id, {
        id: req.user.id,
        role: req.user.role,
    }, req.body?.stripeSubscriptionId);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Subscription purchased successfully',
        data: result,
    });
});
const getSubscriptionPlanList = (0, catchAsync_1.default)(async (req, res) => {
    const result = await SubscriptionPlan_service_1.subscriptionPlanService.getSubscriptionPlanList();
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Subscription plans retrieved successfully',
        data: result,
    });
});
const getSubscriptionsBaseUser = (0, catchAsync_1.default)(async (req, res) => {
    const result = await SubscriptionPlan_service_1.subscriptionPlanService.getSubscriptionsByUser(req.user.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'User subscriptions retrieved successfully',
        data: result,
    });
});
const getSubscriptionPlanById = (0, catchAsync_1.default)(async (req, res) => {
    const result = await SubscriptionPlan_service_1.subscriptionPlanService.getSubscriptionPlanById(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Subscription plan retrieved successfully',
        data: result,
    });
});
const updateSubscriptionPlan = (0, catchAsync_1.default)(async (req, res) => {
    const result = await SubscriptionPlan_service_1.subscriptionPlanService.updateSubscriptionPlan(req.params.id, req.body, {
        id: req.user.id,
        role: req.user.role,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Subscription plan updated successfully',
        data: result,
    });
});
const deleteSubscriptionPlan = (0, catchAsync_1.default)(async (req, res) => {
    const result = await SubscriptionPlan_service_1.subscriptionPlanService.deleteSubscriptionPlan(req.params.id, {
        id: req.user.id,
        role: req.user.role,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Subscription plan deleted successfully',
        data: result,
    });
});
exports.SubscriptionPlanController = {
    createSubscriptionPlan,
    buySubscription,
    getSubscriptionPlanList,
    getSubscriptionsBaseUser,
    getSubscriptionPlanById,
    updateSubscriptionPlan,
    deleteSubscriptionPlan,
};
