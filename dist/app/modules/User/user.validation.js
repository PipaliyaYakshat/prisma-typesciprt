"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserValidation = void 0;
const zod_1 = require("zod");
// ✅ Create User Schema
const CreateUserValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        fullName: zod_1.z.string().min(1, "Full name is required"),
        email: zod_1.z.string().email("Invalid email address"),
        password: zod_1.z
            .string()
            .min(8, "Password must be at least 8 characters long")
            .nonempty("Password is required"),
        role: zod_1.z
            .enum([
            "ADMIN",
            "SUPER_ADMIN",
            "GUEST",
            "SCHOOL",
            "SHOP",
            "STUDENT",
            "PROFESSIONAL",
            "USER",
        ])
            .optional(),
    }),
});
// ✅ Login Schema
const UserLoginValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().email("Email is required"),
        password: zod_1.z
            .string()
            .min(8, "Password must be at least 8 characters long")
            .nonempty("Password is required"),
    }),
});
// ✅ Update User Schema
const UserUpdateValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        fullName: zod_1.z.string().optional(),
        email: zod_1.z.string().email("Invalid email").optional(),
        password: zod_1.z
            .string()
            .min(8, "Password must be at least 8 characters long")
            .optional(),
        role: zod_1.z
            .enum([
            "ADMIN",
            "SUPER_ADMIN",
            "GUEST",
            "SCHOOL",
            "SHOP",
            "STUDENT",
            "PROFESSIONAL",
            "USER",
        ])
            .optional(),
        status: zod_1.z.enum(["ACTIVE", "INACTIVE", "BLOCKED"]).optional(),
    }),
});
// ✅ Get Users Schema (with pagination)
const GetUsersValidationSchema = zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z
            .string()
            .optional()
            .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
            message: "Page must be a positive number",
        }),
        limit: zod_1.z
            .string()
            .optional()
            .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
            message: "Limit must be a positive number",
        }),
    }),
});
// ✅ Set Role Schema
const SetRoleValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        role: zod_1.z.enum([
            "ADMIN",
            "SUPER_ADMIN",
            "GUEST",
            "SCHOOL",
            "SHOP",
            "STUDENT",
            "PROFESSIONAL",
            "USER",
        ]),
    }),
});
// ✅ ZipCode to Lat/Long Schema (US)
const ZipCodeValidationSchema = zod_1.z.object({
    query: zod_1.z.object({
        zipCode: zod_1.z.string().min(1, "Zip code is required"),
    }),
});
// ✅ Postcode to Lat/Long Schema (UK)
const PostcodeValidationSchema = zod_1.z.object({
    query: zod_1.z.object({
        postcode: zod_1.z.string().min(1, "Postcode is required"),
    }),
});
// ✅ Update Profile Schema
const UpdateProfileValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        profileImage: zod_1.z.string().optional(),
        coverImage: zod_1.z.string().optional(),
        fullName: zod_1.z.string().min(1, "Full name cannot be empty").optional(),
        studentSelectLevel: zod_1.z.string().optional(),
        professionSelectRole: zod_1.z.string().optional(),
        address: zod_1.z.string().optional(),
        phoneNumber: zod_1.z.string().optional(),
        bio: zod_1.z.string().optional(),
    }),
});
// ✅ Update Organization Schema
const UpdateOrganizationValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        fullName: zod_1.z.string().min(1, "Full name cannot be empty").optional(),
        profileImage: zod_1.z.string().optional(),
        coverImage: zod_1.z.string().optional(),
        bio: zod_1.z.string().optional(),
        address: zod_1.z.string().optional(),
        website: zod_1.z.union([zod_1.z.string().url("Invalid website URL"), zod_1.z.literal("")]).optional(),
        phoneNumber: zod_1.z.string().optional(),
    }),
});
// ✅ Get All Shop Schema
const GetAllShopValidationSchema = zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z
            .string()
            .optional()
            .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
            message: "Page must be a positive number",
        }),
        limit: zod_1.z
            .string()
            .optional()
            .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
            message: "Limit must be a positive number",
        }),
    }),
});
// ✅ Get All School Schema
const GetAllSchoolValidationSchema = zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z
            .string()
            .optional()
            .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
            message: "Page must be a positive number",
        }),
        limit: zod_1.z
            .string()
            .optional()
            .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
            message: "Limit must be a positive number",
        }),
    }),
});
// ✅ Get All Organization Schema
const GetAllOrganizationValidationSchema = zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z
            .string()
            .optional()
            .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
            message: "Page must be a positive number",
        }),
        limit: zod_1.z
            .string()
            .optional()
            .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
            message: "Limit must be a positive number",
        }),
    }),
});
// ✅ Get Student Count Based on Progress Schema (no query params needed)
const GetStudentCountBasedOnProgressValidationSchema = zod_1.z.object({
    query: zod_1.z.object({}).optional(),
});
// ✅ Get All Student By School Schema
const GetAllStudentBySchoolValidationSchema = zod_1.z.object({
    query: zod_1.z.object({
        schoolId: zod_1.z.string().optional(),
        page: zod_1.z
            .string()
            .optional()
            .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
            message: "Page must be a positive number",
        }),
        limit: zod_1.z
            .string()
            .optional()
            .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
            message: "Limit must be a positive number",
        }),
    }),
});
// ✅ Get All User Base Organizations Schema
const GetAllUserBaseOrganizationsValidationSchema = zod_1.z.object({
    query: zod_1.z.object({
        page: zod_1.z
            .string()
            .optional()
            .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
            message: "Page must be a positive number",
        }),
        limit: zod_1.z
            .string()
            .optional()
            .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
            message: "Limit must be a positive number",
        }),
    }),
});
exports.UserValidation = {
    CreateUserValidationSchema,
    UserLoginValidationSchema,
    UserUpdateValidationSchema,
    GetUsersValidationSchema,
    SetRoleValidationSchema,
    ZipCodeValidationSchema,
    PostcodeValidationSchema,
    UpdateProfileValidationSchema,
    UpdateOrganizationValidationSchema,
    GetAllShopValidationSchema,
    GetAllSchoolValidationSchema,
    GetAllOrganizationValidationSchema,
    GetStudentCountBasedOnProgressValidationSchema,
    GetAllStudentBySchoolValidationSchema,
    GetAllUserBaseOrganizationsValidationSchema,
};
