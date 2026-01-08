"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const Notification_controller_1 = require("./Notification.controller");
const Notification_validation_1 = require("./Notification.validation");
const router = express_1.default.Router();
router.post('/send-single', auth_1.authenticate, (0, validateRequest_1.default)(Notification_validation_1.NotificationValidation.sendSingleSchema), Notification_controller_1.NotificationController.sendSingle);
router.post('/send-multiple', auth_1.authenticate, (0, validateRequest_1.default)(Notification_validation_1.NotificationValidation.sendMultipleSchema), Notification_controller_1.NotificationController.sendMultiple);
router.get('/', auth_1.authenticate, Notification_controller_1.NotificationController.getMine);
router.get('/:id', auth_1.authenticate, Notification_controller_1.NotificationController.getById);
exports.notificationRoutes = router;
