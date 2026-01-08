"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRoutes = void 0;
const express_1 = __importDefault(require("express"));
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const user_validation_1 = require("./user.validation");
const user_controller_1 = require("./user.controller");
const auth_1 = require("../../middlewares/auth");
const fileUploader_1 = require("../../../helpars/fileUploader");
const router = express_1.default.Router();
router.post("/register", (0, validateRequest_1.default)(user_validation_1.UserValidation.CreateUserValidationSchema), user_controller_1.userController.createUser);
router.get("/", (0, validateRequest_1.default)(user_validation_1.UserValidation.GetUsersValidationSchema), user_controller_1.userController.getUsers);
router.patch("/set-role", auth_1.authenticate, (0, validateRequest_1.default)(user_validation_1.UserValidation.SetRoleValidationSchema), user_controller_1.userController.setRole);
router.get("/zipcode", (0, validateRequest_1.default)(user_validation_1.UserValidation.ZipCodeValidationSchema), user_controller_1.userController.zipCodeToLatLong);
router.get("/postcode", (0, validateRequest_1.default)(user_validation_1.UserValidation.PostcodeValidationSchema), user_controller_1.userController.getLatLong);
router.patch("/toggle-visibility", auth_1.authenticate, user_controller_1.userController.toggleVisibility);
router.patch("/update-profile", auth_1.authenticate, fileUploader_1.fileUploader.updateProfile, async (req, res, next) => {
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
    catch (err) {
        return next(err);
    }
}, (0, validateRequest_1.default)(user_validation_1.UserValidation.UpdateProfileValidationSchema), user_controller_1.userController.updateProfile);
router.patch("/update-organization", auth_1.authenticate, (0, auth_1.authorizeRoles)("SCHOOL", "SHOP"), fileUploader_1.fileUploader.updateProfile, async (req, res, next) => {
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
    catch (err) {
        return next(err);
    }
}, (0, validateRequest_1.default)(user_validation_1.UserValidation.UpdateOrganizationValidationSchema), user_controller_1.userController.updateOrganization);
router.get("/shops", (0, validateRequest_1.default)(user_validation_1.UserValidation.GetAllShopValidationSchema), user_controller_1.userController.getAllShop);
router.get("/schools", (0, validateRequest_1.default)(user_validation_1.UserValidation.GetAllSchoolValidationSchema), user_controller_1.userController.getAllSchool);
router.get("/organizations", (0, validateRequest_1.default)(user_validation_1.UserValidation.GetAllOrganizationValidationSchema), user_controller_1.userController.getAllOrganization);
router.get("/students/progress-count", auth_1.authenticate, (0, validateRequest_1.default)(user_validation_1.UserValidation.GetStudentCountBasedOnProgressValidationSchema), user_controller_1.userController.getStudentCountBasedOnProgress);
router.get("/students/by-school", auth_1.authenticate, (0, validateRequest_1.default)(user_validation_1.UserValidation.GetAllStudentBySchoolValidationSchema), user_controller_1.userController.getAllStudentBySchool);
router.get("/users/by-organizations", (0, validateRequest_1.default)(user_validation_1.UserValidation.GetAllUserBaseOrganizationsValidationSchema), user_controller_1.userController.getAllUserBaseOrganizations);
exports.userRoutes = router;
