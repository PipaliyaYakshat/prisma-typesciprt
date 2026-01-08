"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resumeRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const Resume_controller_1 = require("./Resume.controller");
const Resume_validation_1 = require("./Resume.validation");
const fileUploader_1 = require("../../../helpars/fileUploader");
const router = express_1.default.Router();
router.post('/', auth_1.authenticate, fileUploader_1.fileUploader.uploadFile, async (req, res, next) => {
    try {
        const file = req.file;
        if (file) {
            const uploaded = await fileUploader_1.fileUploader.uploadToCloudinary(file);
            req.body = { ...req.body, pdf: uploaded.Location };
        }
        return next();
    }
    catch (err) {
        return next(err);
    }
}, (0, validateRequest_1.default)(Resume_validation_1.ResumeValidation.createSchema), Resume_controller_1.ResumeController.createResume);
router.get('/', auth_1.authenticate, Resume_controller_1.ResumeController.getResumeList);
router.get('/my', auth_1.authenticate, Resume_controller_1.ResumeController.getMyResume);
router.get('/user/:userId', auth_1.authenticate, Resume_controller_1.ResumeController.getResumeByUserId);
router.get('/:id', auth_1.authenticate, Resume_controller_1.ResumeController.getResumeById);
router.put('/:id', auth_1.authenticate, fileUploader_1.fileUploader.uploadFile, async (req, res, next) => {
    try {
        const file = req.file;
        if (file) {
            const uploaded = await fileUploader_1.fileUploader.uploadToCloudinary(file);
            req.body = { ...req.body, pdf: uploaded.Location };
        }
        return next();
    }
    catch (err) {
        return next(err);
    }
}, (0, validateRequest_1.default)(Resume_validation_1.ResumeValidation.updateSchema), Resume_controller_1.ResumeController.updateResume);
router.delete('/:id', auth_1.authenticate, Resume_controller_1.ResumeController.deleteResume);
exports.resumeRoutes = router;
