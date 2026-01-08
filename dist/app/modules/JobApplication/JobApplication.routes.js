"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.jobApplicationRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const JobApplication_controller_1 = require("./JobApplication.controller");
const JobApplication_validation_1 = require("./JobApplication.validation");
const fileUploader_1 = require("../../../helpars/fileUploader");
const router = express_1.default.Router();
const processResumeUpload = async (req, _res, next) => {
    try {
        const file = req.file;
        if (file) {
            const uploaded = await fileUploader_1.fileUploader.uploadToCloudinary(file);
            req.body = { ...req.body, resume: uploaded.Location };
        }
        return next();
    }
    catch (err) {
        return next(err);
    }
};
router.get('/', auth_1.authenticate, JobApplication_controller_1.JobApplicationController.getAllApplications);
router.post('/', auth_1.authenticate, fileUploader_1.fileUploader.uploadFile, processResumeUpload, (0, validateRequest_1.default)(JobApplication_validation_1.JobApplicationValidation.createSchema), JobApplication_controller_1.JobApplicationController.createApplication);
router.get('/my', auth_1.authenticate, JobApplication_controller_1.JobApplicationController.getMyApplications);
router.get('/post/:postId', auth_1.authenticate, JobApplication_controller_1.JobApplicationController.getApplicationsByPost);
router.get('/:id', auth_1.authenticate, JobApplication_controller_1.JobApplicationController.getApplicationById);
router.put('/:id', auth_1.authenticate, fileUploader_1.fileUploader.uploadFile, processResumeUpload, (0, validateRequest_1.default)(JobApplication_validation_1.JobApplicationValidation.updateSchema), JobApplication_controller_1.JobApplicationController.updateApplication);
router.delete('/:id', auth_1.authenticate, JobApplication_controller_1.JobApplicationController.deleteApplication);
exports.jobApplicationRoutes = router;
