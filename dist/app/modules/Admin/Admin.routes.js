"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const Admin_controller_1 = require("./Admin.controller");
const client_1 = require("@prisma/client");
const fileUploader_1 = require("../../../helpars/fileUploader");
const router = express_1.default.Router();
router.delete("/users/:id", auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN), Admin_controller_1.AdminController.softDeleteUser);
router.get("/admins/:id", auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN), Admin_controller_1.AdminController.getAdminById);
router.patch("/admins/:id", auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN), fileUploader_1.fileUploader.updateProfile, async (req, res, next) => {
    try {
        const files = req.files;
        if (files?.profile && files.profile[0]) {
            const uploaded = await fileUploader_1.fileUploader.uploadToCloudinary(files.profile[0]);
            req.body = { ...req.body, profileImage: uploaded.Location };
        }
        if (files?.cover && files.cover[0]) {
            const uploaded = await fileUploader_1.fileUploader.uploadToCloudinary(files.cover[0]);
            req.body = { ...req.body, coverImage: uploaded.Location };
        }
        return next();
    }
    catch (error) {
        return next(error);
    }
}, Admin_controller_1.AdminController.updateAdmin);
router.delete("/admins/:id", auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN), Admin_controller_1.AdminController.deleteAdmin);
router.patch("/block/:id", auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN), Admin_controller_1.AdminController.blockUser);
router.get("/post-analysis", auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN), Admin_controller_1.AdminController.getPostAnalysis);
router.get("/user-summary", auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN), Admin_controller_1.AdminController.getUserSummary);
exports.adminRoutes = router;
