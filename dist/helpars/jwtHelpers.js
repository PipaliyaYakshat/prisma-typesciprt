"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.jwtHelpers = void 0;
exports.generateToken = generateToken;
exports.verifyAccessToken = verifyAccessToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || "YP";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "30d";
function generateToken(payload) {
    const signOptions = { expiresIn: JWT_EXPIRES_IN };
    const data = { sub: payload.sub, email: payload.email, role: payload.role };
    return jsonwebtoken_1.default.sign(data, JWT_SECRET, signOptions);
}
function verifyAccessToken(token) {
    return jsonwebtoken_1.default.verify(token, JWT_SECRET);
}
exports.jwtHelpers = {
    generateToken,
    verifyAccessToken
};
