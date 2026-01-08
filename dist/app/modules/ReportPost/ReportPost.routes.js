"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportPostRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const ReportPost_controller_1 = require("./ReportPost.controller");
const ReportPost_validation_1 = require("./ReportPost.validation");
const client_1 = require("@prisma/client");
const router = express_1.default.Router();
router.post('/', auth_1.authenticate, (0, validateRequest_1.default)(ReportPost_validation_1.ReportPostValidation.createSchema), ReportPost_controller_1.ReportPostController.createReportPost);
router.get('/:id', auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN), ReportPost_controller_1.ReportPostController.getReportPostById);
router.get('/post/:postId', auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN), ReportPost_controller_1.ReportPostController.getAllReportsByPostId);
router.put('/:id', auth_1.authenticate, (0, validateRequest_1.default)(ReportPost_validation_1.ReportPostValidation.updateSchema), ReportPost_controller_1.ReportPostController.updateReportPost);
router.delete('/:id', auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.ADMIN, client_1.UserRole.SUPER_ADMIN), ReportPost_controller_1.ReportPostController.deleteReportPost);
exports.reportPostRoutes = router;
