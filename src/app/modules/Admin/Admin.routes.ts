import express from "express";
import { authenticate, authorizeRoles } from "../../middlewares/auth";
import { AdminController } from "./Admin.controller";
import { UserRole } from "@prisma/client";
import { fileUploader } from "../../../helpars/fileUploader";

const router = express.Router();

router.delete(
  "/users/:id",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  AdminController.softDeleteUser
);

router.get(
  "/admins/:id",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  AdminController.getAdminById
);

router.patch(
  "/admins/:id",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  fileUploader.updateProfile,
  async (req, res, next) => {
    try {
      const files = (req as any).files as {
        profile?: Express.Multer.File[];
        cover?: Express.Multer.File[];
      };

      if (files?.profile && files.profile[0]) {
        const uploaded = await fileUploader.uploadToCloudinary(files.profile[0]);
        (req as any).body = { ...req.body, profileImage: uploaded.Location };
      }

      if (files?.cover && files.cover[0]) {
        const uploaded = await fileUploader.uploadToCloudinary(files.cover[0]);
        (req as any).body = { ...req.body, coverImage: uploaded.Location };
      }

      return next();
    } catch (error) {
      return next(error);
    }
  },
  AdminController.updateAdmin
);

router.delete(
  "/admins/:id",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  AdminController.deleteAdmin
);

router.patch(
  "/block/:id",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  AdminController.blockUser
);

router.get(
  "/post-analysis",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  AdminController.getPostAnalysis
);

router.get(
  "/user-summary",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  AdminController.getUserSummary
);

export const adminRoutes = router;

