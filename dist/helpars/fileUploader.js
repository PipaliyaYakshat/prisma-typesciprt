"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileUploader = void 0;
const multer_1 = __importDefault(require("multer"));
const cloudinary_1 = require("cloudinary");
const multer_storage_cloudinary_1 = require("multer-storage-cloudinary");
const streamifier_1 = __importDefault(require("streamifier"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
cloudinary_1.v2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "dxu9jsb4k",
    api_key: process.env.CLOUDINARY_API_KEY || "135561797687116",
    api_secret: process.env.CLOUDINARY_API_SECRET || "Hv8YyiyraCMCSYHVE8zLJG1RfhQ",
});
const storage = multer_1.default.memoryStorage();
const upload = (0, multer_1.default)({ storage });
const cloudinaryStorage = new multer_storage_cloudinary_1.CloudinaryStorage({
    cloudinary: cloudinary_1.v2,
    params: {
        public_id: (req, file) => `${Date.now()}_${file.originalname}`,
    },
});
const cloudinaryUpload = (0, multer_1.default)({ storage: cloudinaryStorage });
const uploadSingle = upload.single("image");
const uploadFile = upload.single("file");
const uploadMultipleImage = upload.fields([{ name: "images", maxCount: 15 }]);
const uploadMultipleImage2 = upload.fields([{ name: "image", maxCount: 15 }]);
const updateProfile = upload.fields([
    { name: "profile", maxCount: 1 },
    { name: "cover", maxCount: 1 },
]);
const uploadPost = upload.fields([
    { name: "photos", maxCount: 500 },
    { name: "videos", maxCount: 100 },
]);
const uploadToCloudinary = async (file) => {
    if (!file)
        throw new Error("File is required for uploading.");
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary_1.v2.uploader.upload_stream({
            folder: "uploads",
            resource_type: "auto",
            use_filename: true,
            unique_filename: false,
        }, (error, result) => {
            if (error) {
                console.error("Error uploading file to Cloudinary:", error);
                return reject(error);
            }
            resolve({
                Location: result?.secure_url || "",
                public_id: result?.public_id || "",
            });
        });
        streamifier_1.default.createReadStream(file.buffer).pipe(uploadStream);
    });
};
exports.fileUploader = {
    upload,
    uploadSingle,
    uploadFile,
    uploadMultipleImage,
    uploadMultipleImage2,
    updateProfile,
    uploadPost,
    cloudinaryUpload,
    uploadToCloudinary,
};
