"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.postRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const Post_controller_1 = require("./Post.controller");
const Post_validation_1 = require("./Post.validation");
const fileUploader_1 = require("../../../helpars/fileUploader");
const router = express_1.default.Router();
const processUploads = async (req, res, next) => {
    try {
        const files = req.files;
        const photos = files?.photos ?? [];
        const videos = files?.videos ?? [];
        const uploadedPhotoUrls = [];
        const uploadedVideoUrls = [];
        if (photos.length) {
            const photoResults = await Promise.all(photos.map((f) => fileUploader_1.fileUploader.uploadToCloudinary(f)));
            photoResults.forEach((r) => uploadedPhotoUrls.push(r.Location));
        }
        if (videos.length) {
            const videoResults = await Promise.all(videos.map((f) => fileUploader_1.fileUploader.uploadToCloudinary(f)));
            videoResults.forEach((r) => uploadedVideoUrls.push(r.Location));
        }
        req.body = {
            ...req.body,
            ...(uploadedPhotoUrls.length ? { photos: uploadedPhotoUrls } : {}),
            ...(uploadedVideoUrls.length ? { videos: uploadedVideoUrls } : {}),
        };
        return next();
    }
    catch (err) {
        return next(err);
    }
};
router.post('/', auth_1.authenticate, fileUploader_1.fileUploader.uploadPost, processUploads, (0, validateRequest_1.default)(Post_validation_1.PostValidation.createSchema), Post_controller_1.PostController.createPost);
router.get('/', auth_1.authenticate, Post_controller_1.PostController.getAllPosts);
router.get('/job', auth_1.authenticate, Post_controller_1.PostController.getJobPosts);
router.get('/my', auth_1.authenticate, Post_controller_1.PostController.getMyPosts);
router.get('/user/:userId', auth_1.authenticate, Post_controller_1.PostController.getPostsByUserId);
router.get('/:id', auth_1.authenticate, Post_controller_1.PostController.getPostById);
router.put('/:id', auth_1.authenticate, fileUploader_1.fileUploader.uploadPost, processUploads, (0, validateRequest_1.default)(Post_validation_1.PostValidation.updateSchema), Post_controller_1.PostController.updatePost);
router.delete('/:id', auth_1.authenticate, Post_controller_1.PostController.deletePost);
exports.postRoutes = router;
