"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const http_status_1 = __importDefault(require("http-status"));
const zod_1 = require("zod");
const handleZodError_1 = __importDefault(require("../../errors/handleZodError"));
const parsePrismaValidationError_1 = __importDefault(require("../../errors/parsePrismaValidationError"));
const ApiErrors_1 = __importDefault(require("../../errors/ApiErrors"));
const config = {
    NODE_ENV: process.env.NODE_ENV || 'development',
};
const globalErrorHandler = (err, req, res, next) => {
    console.error('🔥 GlobalErrorHandler:', err);
    let statusCode = http_status_1.default.INTERNAL_SERVER_ERROR;
    let message = 'Something went wrong!';
    let errorSources = [];
    if (err instanceof zod_1.ZodError) {
        const simplified = (0, handleZodError_1.default)(err);
        statusCode = simplified.statusCode;
        message = simplified.message;
        errorSources = simplified.errorSources;
    }
    else if (err instanceof ApiErrors_1.default) {
        statusCode = err.statusCode;
        message = err.message;
        errorSources.push({ type: 'ApiError', message: err.message });
    }
    else if (err instanceof client_1.Prisma.PrismaClientValidationError) {
        statusCode = http_status_1.default.BAD_REQUEST;
        message = (0, parsePrismaValidationError_1.default)(err.message);
        errorSources.push({ type: 'PrismaClientValidationError', message });
    }
    else if (err instanceof client_1.Prisma.PrismaClientInitializationError) {
        statusCode = http_status_1.default.INTERNAL_SERVER_ERROR;
        message =
            'Failed to initialize Prisma Client. Check your database connection or configuration.';
        errorSources.push({ type: 'PrismaClientInitializationError', message });
    }
    else if (err instanceof client_1.Prisma.PrismaClientRustPanicError) {
        statusCode = http_status_1.default.INTERNAL_SERVER_ERROR;
        message =
            'A critical error occurred in the Prisma engine. Please try again later.';
        errorSources.push({ type: 'PrismaClientRustPanicError', message });
    }
    else if (err instanceof client_1.Prisma.PrismaClientUnknownRequestError) {
        statusCode = http_status_1.default.INTERNAL_SERVER_ERROR;
        message = 'An unknown error occurred while processing the Prisma request.';
        errorSources.push({ type: 'PrismaClientUnknownRequestError', message });
    }
    else if (err instanceof SyntaxError) {
        statusCode = http_status_1.default.BAD_REQUEST;
        message = 'Syntax error in the request.';
        errorSources.push({ type: 'SyntaxError', message });
    }
    else if (err instanceof TypeError) {
        statusCode = http_status_1.default.BAD_REQUEST;
        message = 'Type error occurred.';
        errorSources.push({ type: 'TypeError', message });
    }
    else if (err instanceof ReferenceError) {
        statusCode = http_status_1.default.BAD_REQUEST;
        message = 'Reference error occurred.';
        errorSources.push({ type: 'ReferenceError', message });
    }
    else if (err instanceof Error) {
        message = err.message || message;
        errorSources.push({ type: 'UnknownError', message: err.message });
    }
    else {
        errorSources.push({ type: 'UnhandledError', message });
    }
    const response = {
        success: false,
        message,
        errorSources,
        stack: config.NODE_ENV === 'development' ? err?.stack ?? null : null,
    };
    res.status(statusCode).json(response);
};
exports.default = globalErrorHandler;
