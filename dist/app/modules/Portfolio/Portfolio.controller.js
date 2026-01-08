"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PortfolioController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const Portfolio_service_1 = require("./Portfolio.service");
const createPortfolio = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Portfolio_service_1.portfolioService.createPortfolio(req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.CREATED,
        success: true,
        message: 'Portfolio item created successfully',
        data: result,
    });
});
const getPortfolioList = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Portfolio_service_1.portfolioService.getPortfolioList({
        userId: req.query.userId || undefined,
        category: req.query.category || undefined,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Portfolio items retrieved successfully',
        data: result,
    });
});
const getMyPortfolioList = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Portfolio_service_1.portfolioService.getPortfolioList({ userId: req.user.id });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Portfolio items retrieved successfully',
        data: result,
    });
});
const getPortfolioListByUserId = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Portfolio_service_1.portfolioService.getPortfolioList({ userId: req.params.userId });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Portfolio items retrieved successfully',
        data: result,
    });
});
const getPortfolioById = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Portfolio_service_1.portfolioService.getPortfolioById(req.params.id);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Portfolio item retrieved successfully',
        data: result,
    });
});
const updatePortfolio = (0, catchAsync_1.default)(async (req, res) => {
    const requester = { id: req.user.id, role: req.user.role };
    const result = await Portfolio_service_1.portfolioService.updatePortfolio(req.params.id, req.body, requester);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Portfolio item updated successfully',
        data: result,
    });
});
const deletePortfolio = (0, catchAsync_1.default)(async (req, res) => {
    const result = await Portfolio_service_1.portfolioService.deletePortfolio(req.params.id, {
        id: req.user.id,
        role: req.user.role,
    });
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Portfolio item deleted successfully',
        data: result,
    });
});
const makeBio = (0, catchAsync_1.default)(async (req, res) => {
    const { prompt } = req.body;
    const result = await Portfolio_service_1.portfolioService.makeBio(prompt);
    (0, sendResponse_1.default)(res, {
        statusCode: http_status_1.default.OK,
        success: true,
        message: 'Bio suggestions generated successfully',
        data: result,
    });
});
exports.PortfolioController = {
    createPortfolio,
    getPortfolioList,
    getMyPortfolioList,
    getPortfolioListByUserId,
    getPortfolioById,
    updatePortfolio,
    deletePortfolio,
    makeBio
};
