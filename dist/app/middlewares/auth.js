"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
exports.authorizeRoles = authorizeRoles;
exports.authorizeSelfOrRoles = authorizeSelfOrRoles;
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../../shared/prisma"));
const jwtHelpers_1 = require("../../helpars/jwtHelpers");
async function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Authorization header missing or invalid" });
    }
    const token = authHeader.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "Token is missing" });
    }
    try {
        const payload = (0, jwtHelpers_1.verifyAccessToken)(token);
        const userId = payload.sub;
        if (!userId) {
            return res.status(401).json({ message: "Token payload missing subject" });
        }
        const user = await prisma_1.default.user.findUnique({ where: { id: userId } });
        if (!user || user.isDeleted) {
            return res.status(401).json({ message: "User not found" });
        }
        if (user.isBlocked || user.status === client_1.UserStatus.BLOCKED) {
            return res.status(403).json({ message: "Account is blocked" });
        }
        if (user.status !== client_1.UserStatus.ACTIVE) {
            return res.status(401).json({ message: "User is inactive" });
        }
        req.user = { id: user.id, email: user.email, role: user.role };
        return next();
    }
    catch (error) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}
function authorizeRoles(...allowedRoles) {
    return function (req, res, next) {
        const userRole = req.user?.role;
        if (!userRole) {
            return res.status(403).json({ message: "User role missing" });
        }
        const isAllowed = allowedRoles.includes(userRole);
        if (!isAllowed) {
            return res.status(403).json({ message: "Forbidden: insufficient role" });
        }
        return next();
    };
}
function authorizeSelfOrRoles(...allowedRoles) {
    return function (req, res, next) {
        const authUser = req.user;
        if (!authUser) {
            return res.status(401).json({ message: "Unauthenticated" });
        }
        const targetUserId = req.params.id;
        if (targetUserId && targetUserId === authUser.id) {
            return next();
        }
        const userRole = authUser.role;
        if (userRole && allowedRoles.includes(userRole)) {
            return next();
        }
        return res.status(403).json({ message: "Forbidden: owner or privileged role required" });
    };
}
