"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const nodemailer_1 = __importDefault(require("nodemailer"));
const emailSender = async (email, html, subject) => {
    const transporter = nodemailer_1.default.createTransport({
        host: "smtp-relay.brevo.com",
        port: 2525,
        secure: false,
        auth: {
            user: "995215002@smtp-brevo.com",
            pass: "xCRWz4VvcmgUqNHa",
        },
    });
    const info = await transporter.sendMail({
        from: "jaydipbela007@gmail.com",
        to: email,
        subject: subject,
        html,
    });
};
exports.default = emailSender;
