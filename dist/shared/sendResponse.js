"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const sendResponse = (res, jsonData) => {
    const { statusCode, success, message, meta, data } = jsonData;
    const response = {
        success,
        message,
    };
    if (meta) {
        response.meta = meta;
    }
    if (data !== undefined) {
        response.data = data;
    }
    res.status(statusCode).json(response);
};
exports.default = sendResponse;
