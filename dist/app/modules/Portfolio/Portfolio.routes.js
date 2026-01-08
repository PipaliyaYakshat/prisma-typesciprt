"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.portfolioRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const Portfolio_controller_1 = require("./Portfolio.controller");
const Portfolio_validation_1 = require("./Portfolio.validation");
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
}, (0, validateRequest_1.default)(Portfolio_validation_1.PortfolioValidation.createSchema), Portfolio_controller_1.PortfolioController.createPortfolio);
router.get('/', auth_1.authenticate, Portfolio_controller_1.PortfolioController.getPortfolioList);
router.get('/my', auth_1.authenticate, Portfolio_controller_1.PortfolioController.getMyPortfolioList);
router.get('/user/:userId', auth_1.authenticate, Portfolio_controller_1.PortfolioController.getPortfolioListByUserId);
router.get('/:id', auth_1.authenticate, Portfolio_controller_1.PortfolioController.getPortfolioById);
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
}, (0, validateRequest_1.default)(Portfolio_validation_1.PortfolioValidation.updateSchema), Portfolio_controller_1.PortfolioController.updatePortfolio);
router.delete('/:id', auth_1.authenticate, Portfolio_controller_1.PortfolioController.deletePortfolio);
router.post('/make-bio', auth_1.authenticate, (0, validateRequest_1.default)(Portfolio_validation_1.PortfolioValidation.makeBioSchema), Portfolio_controller_1.PortfolioController.makeBio);
exports.portfolioRoutes = router;
