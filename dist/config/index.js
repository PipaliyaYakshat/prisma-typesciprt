"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.join(process.cwd(), '.env') });
exports.default = {
    env: process.env.NODE_ENV || "development",
    stripe_key: process.env.STRIPE_SECRET_KEY,
    port: process.env.PORT || "3000",
    bcrypt_salt_rounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 12,
    jwt: {
        jwt_secret: process.env.JWT_SECRET || "YP",
        expires_in: process.env.JWT_EXPIRES_IN || "30d",
        refresh_token_secret: process.env.JWT_REFRESH_SECRET || "PY",
        refresh_token_expires_in: process.env.JWT_REFRESH_EXPIRES_IN || "30d",
        reset_pass_secret: process.env.JWT_RESET_PASS_SECRET || "RP",
        reset_pass_token_expires_in: process.env.JWT_RESET_PASS_EXPIRES_IN || "5m"
    },
    reset_pass_link: process.env.RESET_PASS_LINK,
    emailSender: {
        email: process.env.EMAIL_SENDER || "jaydipbela001@gmail.com",
        app_pass: process.env.EMAIL_APP_PASS || "aibx vfyc gauw maum"
    },
};
