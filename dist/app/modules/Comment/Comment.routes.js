"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = require("../../middlewares/auth");
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const Comment_controller_1 = require("./Comment.controller");
const Comment_validation_1 = require("./Comment.validation");
const router = express_1.default.Router();
router.post('/', auth_1.authenticate, (0, validateRequest_1.default)(Comment_validation_1.CommentValidation.createSchema), Comment_controller_1.CommentController.createComment);
router.get('/:id', auth_1.authenticate, Comment_controller_1.CommentController.getCommentById);
router.get('/post/:postId', auth_1.authenticate, Comment_controller_1.CommentController.getCommentsByPostId);
router.put('/:id', auth_1.authenticate, (0, validateRequest_1.default)(Comment_validation_1.CommentValidation.updateSchema), Comment_controller_1.CommentController.updateComment);
router.delete('/:id', auth_1.authenticate, Comment_controller_1.CommentController.deleteComment);
exports.commentRoutes = router;
