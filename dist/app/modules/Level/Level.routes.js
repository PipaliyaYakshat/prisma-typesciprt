"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.levelRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const Level_controller_1 = require("./Level.controller");
const Level_validation_1 = require("./Level.validation");
const client_1 = require("@prisma/client");
const router = express_1.default.Router();
router.post('/', auth_1.authenticate, (0, auth_1.authorizeRoles)(client_1.UserRole.SHOP, client_1.UserRole.SCHOOL), (0, validateRequest_1.default)(Level_validation_1.LevelValidation.createSchema), Level_controller_1.LevelController.createLevel);
router.get('/', auth_1.authenticate, Level_controller_1.LevelController.getLevelList);
router.get('/:id', auth_1.authenticate, Level_controller_1.LevelController.getLevelById);
router.put('/:id', auth_1.authenticate, (0, validateRequest_1.default)(Level_validation_1.LevelValidation.updateSchema), Level_controller_1.LevelController.updateLevel);
router.delete('/:id', auth_1.authenticate, Level_controller_1.LevelController.deleteLevel);
exports.levelRoutes = router;
