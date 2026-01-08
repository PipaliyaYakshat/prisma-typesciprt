"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.risingStarRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const RisingStar_controller_1 = require("./RisingStar.controller");
const RisingStar_validation_1 = require("./RisingStar.validation");
const router = express_1.default.Router();
router.post('/', auth_1.authenticate, (0, validateRequest_1.default)(RisingStar_validation_1.RisingStarValidation.createSchema), RisingStar_controller_1.RisingStarController.createRisingStar);
router.get('/', auth_1.authenticate, RisingStar_controller_1.RisingStarController.getAllRisingStars);
router.get('/:id', auth_1.authenticate, RisingStar_controller_1.RisingStarController.getRisingStarById);
router.put('/:id', auth_1.authenticate, (0, validateRequest_1.default)(RisingStar_validation_1.RisingStarValidation.updateSchema), RisingStar_controller_1.RisingStarController.updateRisingStar);
router.delete('/:id', auth_1.authenticate, RisingStar_controller_1.RisingStarController.deleteRisingStar);
exports.risingStarRoutes = router;
