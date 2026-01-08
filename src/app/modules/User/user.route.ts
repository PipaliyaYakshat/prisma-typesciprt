import express from "express";
import validateRequest from "../../middlewares/validateRequest";
import { UserValidation } from "./user.validation";
import { userController } from "./user.controller";
import { authenticate, authorizeRoles } from "../../middlewares/auth";
import { fileUploader } from "../../../helpars/fileUploader";

const router = express.Router();

router.post(
  "/register",
  validateRequest(UserValidation.CreateUserValidationSchema),
  userController.createUser
);

router.get(
  "/",
  validateRequest(UserValidation.GetUsersValidationSchema),
  userController.getUsers
);

router.patch(
  "/set-role",
  authenticate,
  validateRequest(UserValidation.SetRoleValidationSchema),
  userController.setRole
);

router.get(
  "/zipcode",
  validateRequest(UserValidation.ZipCodeValidationSchema),
  userController.zipCodeToLatLong
);

router.get(
  "/postcode",
  validateRequest(UserValidation.PostcodeValidationSchema),
  userController.getLatLong
);

router.patch(
  "/toggle-visibility",
  authenticate,
  userController.toggleVisibility
);

router.patch(
  "/update-profile",
  authenticate,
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
    } catch (err) {
      return next(err);
    }
  },
  validateRequest(UserValidation.UpdateProfileValidationSchema),
  userController.updateProfile
);

router.patch(
  "/update-organization",
  authenticate,
  authorizeRoles("SCHOOL", "SHOP"),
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
    } catch (err) {
      return next(err);
    }
  },
  validateRequest(UserValidation.UpdateOrganizationValidationSchema),
  userController.updateOrganization
);

router.get(
  "/shops",
  validateRequest(UserValidation.GetAllShopValidationSchema),
  userController.getAllShop
);

router.get(
  "/schools",
  validateRequest(UserValidation.GetAllSchoolValidationSchema),
  userController.getAllSchool
);

router.get(
  "/organizations",
  validateRequest(UserValidation.GetAllOrganizationValidationSchema),
  userController.getAllOrganization
);

router.get(
  "/students/progress-count",
  authenticate,
  validateRequest(UserValidation.GetStudentCountBasedOnProgressValidationSchema),
  userController.getStudentCountBasedOnProgress
);

router.get(
  "/students/by-school",
  authenticate,
  validateRequest(UserValidation.GetAllStudentBySchoolValidationSchema),
  userController.getAllStudentBySchool
);

router.get(
  "/users/by-organizations",
  validateRequest(UserValidation.GetAllUserBaseOrganizationsValidationSchema),
  userController.getAllUserBaseOrganizations
);

export const userRoutes = router;