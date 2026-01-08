"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.galleryRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const Gallery_controller_1 = require("./Gallery.controller");
const Gallery_validation_1 = require("./Gallery.validation");
const fileUploader_1 = require("../../../helpars/fileUploader");
const router = express_1.default.Router();
router.post('/', auth_1.authenticate, fileUploader_1.fileUploader.uploadSingle, async (req, res, next) => {
    try {
        const file = req.file;
        if (file) {
            const uploaded = await fileUploader_1.fileUploader.uploadToCloudinary(file);
            req.body = { ...req.body, image: uploaded.Location };
        }
        return next();
    }
    catch (err) {
        return next(err);
    }
}, (0, validateRequest_1.default)(Gallery_validation_1.GalleryValidation.createSchema), Gallery_controller_1.GalleryController.createGallery);
router.get('/', auth_1.authenticate, Gallery_controller_1.GalleryController.getAllGalleries);
router.get('/my', auth_1.authenticate, Gallery_controller_1.GalleryController.getMyGalleries);
router.get('/user/:userId', auth_1.authenticate, Gallery_controller_1.GalleryController.getAllGalleriesByUserId);
router.get('/:id', auth_1.authenticate, Gallery_controller_1.GalleryController.getGalleryById);
router.put('/:id', auth_1.authenticate, fileUploader_1.fileUploader.uploadSingle, async (req, res, next) => {
    try {
        const file = req.file;
        if (file) {
            const uploaded = await fileUploader_1.fileUploader.uploadToCloudinary(file);
            req.body = { ...req.body, image: uploaded.Location };
        }
        return next();
    }
    catch (err) {
        return next(err);
    }
}, (0, validateRequest_1.default)(Gallery_validation_1.GalleryValidation.updateSchema), Gallery_controller_1.GalleryController.updateGallery);
router.delete('/:id', auth_1.authenticate, Gallery_controller_1.GalleryController.deleteGallery);
exports.galleryRoutes = router;
