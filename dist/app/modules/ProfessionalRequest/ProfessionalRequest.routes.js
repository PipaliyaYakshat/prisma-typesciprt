"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.professionalRequestRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const ProfessionalRequest_controller_1 = require("./ProfessionalRequest.controller");
const ProfessionalRequest_validation_1 = require("./ProfessionalRequest.validation");
const router = express_1.default.Router();
router.post('/', auth_1.authenticate, (0, validateRequest_1.default)(ProfessionalRequest_validation_1.ProfessionalRequestValidation.createSchema), ProfessionalRequest_controller_1.ProfessionalRequestController.createProfessionalRequest);
router.get('/', auth_1.authenticate, ProfessionalRequest_controller_1.ProfessionalRequestController.getProfessionalRequestList);
router.get('/my-requests', auth_1.authenticate, ProfessionalRequest_controller_1.ProfessionalRequestController.getMyProfessionalRequests);
router.get('/:id', auth_1.authenticate, ProfessionalRequest_controller_1.ProfessionalRequestController.getProfessionalRequestById);
router.put('/status/:id', auth_1.authenticate, (0, validateRequest_1.default)(ProfessionalRequest_validation_1.ProfessionalRequestValidation.updateStatusSchema), ProfessionalRequest_controller_1.ProfessionalRequestController.updateProfessionalRequestStatus);
router.delete('/:id', auth_1.authenticate, ProfessionalRequest_controller_1.ProfessionalRequestController.deleteProfessionalRequest);
exports.professionalRequestRoutes = router;
