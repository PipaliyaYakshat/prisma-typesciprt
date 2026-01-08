"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.likeRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const Like_controller_1 = require("./Like.controller");
const router = express_1.default.Router();
router.post('/:postId', auth_1.authenticate, Like_controller_1.LikeController.toggleLike);
router.get('/my', auth_1.authenticate, Like_controller_1.LikeController.getAllMyLikeIds);
router.get('/:postId', auth_1.authenticate, Like_controller_1.LikeController.getLikeByPostId);
exports.likeRoutes = router;
