import { z } from "zod";

// ✅ Create User Schema
const CreateUserValidationSchema = z.object({
  body: z.object({
    fullName: z.string().min(1, "Full name is required"),
    email: z.string().email("Invalid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long")
      .nonempty("Password is required"),
    role: z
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
const UserLoginValidationSchema = z.object({
  body: z.object({
    email: z.string().email("Email is required"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long")
      .nonempty("Password is required"),
  }),
});

// ✅ Update User Schema
const UserUpdateValidationSchema = z.object({
  body: z.object({
    fullName: z.string().optional(),
    email: z.string().email("Invalid email").optional(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long")
      .optional(),
    role: z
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
    status: z.enum(["ACTIVE", "INACTIVE", "BLOCKED"]).optional(),
  }),
});

// ✅ Get Users Schema (with pagination)
const GetUsersValidationSchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
        message: "Page must be a positive number",
      }),
    limit: z
      .string()
      .optional()
      .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
        message: "Limit must be a positive number",
      }),
  }),
});

// ✅ Set Role Schema
const SetRoleValidationSchema = z.object({
  body: z.object({
    role: z.enum([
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
const ZipCodeValidationSchema = z.object({
  query: z.object({
    zipCode: z.string().min(1, "Zip code is required"),
  }),
});

// ✅ Postcode to Lat/Long Schema (UK)
const PostcodeValidationSchema = z.object({
  query: z.object({
    postcode: z.string().min(1, "Postcode is required"),
  }),
});

// ✅ Update Profile Schema
const UpdateProfileValidationSchema = z.object({
  body: z.object({
    profileImage: z.string().optional(),
    coverImage: z.string().optional(),
    fullName: z.string().min(1, "Full name cannot be empty").optional(),
    studentSelectLevel: z.string().optional(),
    professionSelectRole: z.string().optional(),
    address: z.string().optional(),
    phoneNumber: z.string().optional(),
    bio: z.string().optional(),
  }),
});

// ✅ Update Organization Schema
const UpdateOrganizationValidationSchema = z.object({
  body: z.object({
    fullName: z.string().min(1, "Full name cannot be empty").optional(),
    profileImage: z.string().optional(),
    coverImage: z.string().optional(),
    bio: z.string().optional(),
    address: z.string().optional(),
    website: z.union([z.string().url("Invalid website URL"), z.literal("")]).optional(),
    phoneNumber: z.string().optional(),
  }),
});

// ✅ Get All Shop Schema
const GetAllShopValidationSchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
        message: "Page must be a positive number",
      }),
    limit: z
      .string()
      .optional()
      .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
        message: "Limit must be a positive number",
      }),
  }),
});

// ✅ Get All School Schema
const GetAllSchoolValidationSchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
        message: "Page must be a positive number",
      }),
    limit: z
      .string()
      .optional()
      .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
        message: "Limit must be a positive number",
      }),
  }),
});

// ✅ Get All Organization Schema
const GetAllOrganizationValidationSchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
        message: "Page must be a positive number",
      }),
    limit: z
      .string()
      .optional()
      .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
        message: "Limit must be a positive number",
      }),
  }),
});

// ✅ Get Student Count Based on Progress Schema (no query params needed)
const GetStudentCountBasedOnProgressValidationSchema = z.object({
  query: z.object({}).optional(),
});

// ✅ Get All Student By School Schema
const GetAllStudentBySchoolValidationSchema = z.object({
  query: z.object({
    schoolId: z.string().optional(),
    page: z
      .string()
      .optional()
      .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
        message: "Page must be a positive number",
      }),
    limit: z
      .string()
      .optional()
      .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
        message: "Limit must be a positive number",
      }),
  }),
});

// ✅ Get All User Base Organizations Schema
const GetAllUserBaseOrganizationsValidationSchema = z.object({
  query: z.object({
    page: z
      .string()
      .optional()
      .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
        message: "Page must be a positive number",
      }),
    limit: z
      .string()
      .optional()
      .refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
        message: "Limit must be a positive number",
      }),
  }),
});

export const UserValidation = {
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
