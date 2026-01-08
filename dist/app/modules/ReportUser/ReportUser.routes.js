"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportUserRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const ReportUser_controller_1 = require("./ReportUser.controller");
const ReportUser_validation_1 = require("./ReportUser.validation");
const client_1 = require("@prisma/client");
const router = express_1.default.Router();
router.post('/', auth_1.authenticate, (0, validateRequest_1.default)(ReportUser_validation_1.ReportUserValidation.createSchema), ReportUser_controller_1.ReportUserController.createReportUser);
router.get('/', auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN), ReportUser_controller_1.ReportUserController.getAllReportUsers);
router.get('/:id', auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN), ReportUser_controller_1.ReportUserController.getReportUserById);
router.put('/:id', auth_1.authenticate, (0, validateRequest_1.default)(ReportUser_validation_1.ReportUserValidation.updateSchema), ReportUser_controller_1.ReportUserController.updateReportUser);
router.delete('/:id', auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN), ReportUser_controller_1.ReportUserController.deleteReportUser);
exports.reportUserRoutes = router;
