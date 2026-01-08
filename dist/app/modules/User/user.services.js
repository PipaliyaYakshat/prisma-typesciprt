"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = void 0;
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const jwtHelpers_1 = require("../../../helpars/jwtHelpers");
const index_1 = __importDefault(require("../../../config/index"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const http_status_1 = __importDefault(require("http-status"));
const zipcodes_1 = __importDefault(require("zipcodes"));
const client_1 = require("@prisma/client");
const createUser = async (data) => {
    const { fullName, email, password, role, fcmToken } = data;
    const existingUser = await prisma_1.default.user.findUnique({
        where: { email },
    });
    if (existingUser) {
        throw new ApiErrors_1.default(http_status_1.default.CONFLICT, `User with email ${email} already exists`);
    }
    const hashedPassword = await bcrypt_1.default.hash(password, Number(index_1.default.bcrypt_salt_rounds) || 10);
    const user = await prisma_1.default.user.create({
        data: {
            fullName,
            email,
            password: hashedPassword,
            role: role ?? client_1.UserRole.USER,
            fcmToken: fcmToken || "",
        },
        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            status: true,
            fcmToken: true,
            createdAt: true,
            updatedAt: true,
        },
    });
    const token = jwtHelpers_1.jwtHelpers.generateToken({
        sub: user.id,
        email: user.email,
        role: user.role || undefined,
    });
    return {
        user,
        token,
    };
};
const getUsers = async (params) => {
    const page = params.page ? Number(params.page) : 1;
    const limit = params.limit ? Number(params.limit) : 10;
    const skip = (page - 1) * limit;
    const total = await prisma_1.default.user.count({
        where: { isDeleted: false },
    });
    const users = await prisma_1.default.user.findMany({
        where: { isDeleted: false },
        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            status: true,
            isBlocked: true,
            isViewed: true,
            createdAt: true,
            updatedAt: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
    });
    return {
        data: users,
        meta: { page, limit, total },
    };
};
const setRole = async (userId, role) => {
    const validRoles = [
        client_1.UserRole.ADMIN,
        client_1.UserRole.SUPER_ADMIN,
        client_1.UserRole.GUEST,
        client_1.UserRole.SCHOOL,
        client_1.UserRole.SHOP,
        client_1.UserRole.STUDENT,
        client_1.UserRole.PROFESSIONAL,
        client_1.UserRole.USER,
    ];
    if (!Object.values(client_1.UserRole).includes(role)) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, `Invalid role. Must be one of: ${Object.values(client_1.UserRole).join(", ")}`);
    }
    const user = await prisma_1.default.user.findUnique({ where: { id: userId } });
    if (!user)
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "User not found");
    if (user.isDeleted)
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "User is deleted");
    const updatedUser = await prisma_1.default.user.update({
        where: { id: userId },
        data: { role: role },
        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            status: true,
            updatedAt: true,
        },
    });
    return updatedUser;
};
const ZipCodeToLatLong = async (zipCode) => {
    try {
        const result = zipcodes_1.default.lookup(zipCode);
        if (!result)
            throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "Zip code not found");
        return {
            latitude: result.latitude,
            longitude: result.longitude,
            city: result.city,
            state: result.state,
        };
    }
    catch (error) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "Invalid zip code");
    }
};
const getLatLong = async (postCode) => {
    try {
        const response = await fetch(`https://api.postcodes.io/postcodes/${postCode}`);
        if (!response.ok)
            throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "Invalid postcode");
        const data = await response.json();
        if (!data.result)
            throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "Postcode not found");
        return {
            latitude: data.result.latitude,
            longitude: data.result.longitude,
        };
    }
    catch (error) {
        throw new ApiErrors_1.default(http_status_1.default.INTERNAL_SERVER_ERROR, "Error fetching postcode data");
    }
};
const toggleVisibility = async (userId) => {
    const user = await prisma_1.default.user.findUnique({ where: { id: userId } });
    if (!user)
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "User not found");
    const updatedUser = await prisma_1.default.user.update({
        where: { id: userId },
        data: { isViewed: !user.isViewed },
        select: {
            id: true,
            isViewed: true,
        },
    });
    return updatedUser;
};
const updateProfile = async (userId, data) => {
    // Check if user exists
    const user = await prisma_1.default.user.findUnique({ where: { id: userId } });
    if (!user)
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "User not found");
    if (user.isDeleted)
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "User is deleted");
    const updateData = {};
    if (data.profileImage !== undefined) {
        updateData.profileImage = data.profileImage;
    }
    if (data.coverImage !== undefined) {
        updateData.coverImage = data.coverImage;
    }
    if (data.fullName !== undefined) {
        updateData.fullName = data.fullName;
    }
    if (data.studentSelectLevel !== undefined) {
        updateData.studentSelectLevel = data.studentSelectLevel;
    }
    if (data.professionSelectRole !== undefined) {
        updateData.professionSelectRole = data.professionSelectRole;
    }
    if (data.address !== undefined) {
        updateData.address = data.address;
    }
    if (data.phoneNumber !== undefined) {
        updateData.phoneNumber = data.phoneNumber;
    }
    if (data.bio !== undefined) {
        updateData.bio = data.bio;
    }
    const updatedUser = await prisma_1.default.user.update({
        where: { id: userId },
        data: updateData,
    });
    return {
        id: updatedUser.id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        profileImage: updatedUser.profileImage,
        coverImage: updatedUser.coverImage,
        address: updatedUser.address,
        phoneNumber: updatedUser.phoneNumber,
        bio: updatedUser.bio,
        studentSelectLevel: updatedUser.studentSelectLevel,
        professionSelectRole: updatedUser.professionSelectRole,
        role: updatedUser.role,
        status: updatedUser.status,
        isCompleteProfile: updatedUser.isCompleteProfile,
        updatedAt: updatedUser.updatedAt,
    };
};
const updateOrganization = async (userId, data) => {
    const user = await prisma_1.default.user.findUnique({
        where: { id: userId },
        include: { organization: true },
    });
    if (!user) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    if (user.isDeleted) {
        throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, "User is deleted");
    }
    if (user.role !== client_1.UserRole.SCHOOL && user.role !== client_1.UserRole.SHOP) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, "Only SCHOOL and SHOP roles can update organization");
    }
    const userUpdateData = {};
    if (data.fullName !== undefined) {
        userUpdateData.fullName = data.fullName;
    }
    if (data.profileImage !== undefined) {
        userUpdateData.profileImage = data.profileImage;
    }
    if (data.coverImage !== undefined) {
        userUpdateData.coverImage = data.coverImage;
    }
    if (data.address !== undefined) {
        userUpdateData.address = data.address;
    }
    if (data.phoneNumber !== undefined) {
        userUpdateData.phoneNumber = data.phoneNumber;
    }
    if (data.bio !== undefined) {
        userUpdateData.bio = data.bio;
    }
    const organizationUpdateData = {};
    if (data.bio !== undefined) {
        organizationUpdateData.description = data.bio;
    }
    if (data.address !== undefined) {
        organizationUpdateData.location = data.address;
    }
    if (data.website !== undefined) {
        organizationUpdateData.website = data.website;
    }
    if (data.phoneNumber !== undefined) {
        organizationUpdateData.phoneNumber = data.phoneNumber;
    }
    if (Object.keys(userUpdateData).length > 0) {
        await prisma_1.default.user.update({
            where: { id: userId },
            data: userUpdateData,
        });
    }
    let organization;
    if (user.organization) {
        if (Object.keys(organizationUpdateData).length > 0) {
            organization = await prisma_1.default.organization.update({
                where: { userId },
                data: organizationUpdateData,
            });
        }
        else {
            organization = user.organization;
        }
    }
    else {
        organization = await prisma_1.default.organization.create({
            data: {
                userId,
                description: organizationUpdateData.description || "",
                location: organizationUpdateData.location || "",
                website: organizationUpdateData.website || "",
                phoneNumber: organizationUpdateData.phoneNumber || "",
            },
        });
    }
    const updatedUser = await prisma_1.default.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            fullName: true,
            email: true,
            profileImage: true,
            coverImage: true,
            address: true,
            phoneNumber: true,
            bio: true,
            role: true,
            status: true,
        },
    });
    return {
        user: updatedUser,
        organization: {
            id: organization.id,
            bio: organization.description,
            address: organization.location,
            website: organization.website,
            phoneNumber: organization.phoneNumber,
            createdAt: organization.createdAt,
            updatedAt: organization.updatedAt,
        },
    };
};
const getAllShop = async (params) => {
    const page = params?.page ? Number(params.page) : 1;
    const limit = params?.limit ? Number(params.limit) : 10;
    const skip = (page - 1) * limit;
    const total = await prisma_1.default.user.count({
        where: {
            role: client_1.UserRole.SHOP,
            isDeleted: false,
        },
    });
    const shops = await prisma_1.default.user.findMany({
        where: {
            role: client_1.UserRole.SHOP,
            isDeleted: false,
        },
        include: {
            organization: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
    });
    return {
        data: shops,
        meta: { page, limit, total },
    };
};
const getAllSchool = async (params) => {
    const page = params?.page ? Number(params.page) : 1;
    const limit = params?.limit ? Number(params.limit) : 10;
    const skip = (page - 1) * limit;
    const total = await prisma_1.default.user.count({
        where: {
            role: client_1.UserRole.SCHOOL,
            isDeleted: false,
        },
    });
    const schools = await prisma_1.default.user.findMany({
        where: {
            role: client_1.UserRole.SCHOOL,
            isDeleted: false,
        },
        include: {
            organization: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
    });
    return {
        data: schools,
        meta: { page, limit, total },
    };
};
const getAllOrganization = async (params) => {
    const page = params?.page ? Number(params.page) : 1;
    const limit = params?.limit ? Number(params.limit) : 10;
    const skip = (page - 1) * limit;
    const total = await prisma_1.default.organization.count();
    const organizations = await prisma_1.default.organization.findMany({
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    coverImage: true,
                    role: true,
                    status: true,
                },
            },
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
    });
    return {
        data: organizations,
        meta: { page, limit, total },
    };
};
const getStudentCountBasedOnProgress = async (requester) => {
    let where = {};
    if (requester?.role === client_1.UserRole.SCHOOL) {
        const org = await prisma_1.default.organization.findUnique({
            where: { userId: requester.id },
        });
        if (!org) {
            return {
                PROFESSIONAL: 0,
                LICENSED: 0,
                ENROLLED: 0,
            };
        }
        where = { organizationId: org.id };
    }
    else if (requester?.role &&
        requester.role !== client_1.UserRole.ADMIN &&
        requester.role !== client_1.UserRole.SUPER_ADMIN) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, "Forbidden: insufficient role");
    }
    const counts = await prisma_1.default.person.groupBy({
        by: ["progress"],
        where,
        _count: {
            id: true,
        },
    });
    const result = {
        PROFESSIONAL: 0,
        LICENSED: 0,
        ENROLLED: 0,
    };
    counts.forEach((item) => {
        result[item.progress] = item._count.id;
    });
    return result;
};
const getAllStudentBySchool = async (params, requester) => {
    const page = params?.page ? Number(params.page) : 1;
    const limit = params?.limit ? Number(params.limit) : 10;
    const skip = (page - 1) * limit;
    let effectiveSchoolId = params?.schoolId;
    if (requester?.role === client_1.UserRole.SCHOOL) {
        effectiveSchoolId = requester.id;
    }
    else if (requester?.role &&
        requester.role !== client_1.UserRole.ADMIN &&
        requester.role !== client_1.UserRole.SUPER_ADMIN) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, "Forbidden: insufficient role");
    }
    if (effectiveSchoolId) {
        const schoolOrganization = await prisma_1.default.organization.findUnique({
            where: { userId: effectiveSchoolId },
        });
        if (!schoolOrganization) {
            throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, "School organization not found");
        }
        const where = {
            organizationId: schoolOrganization.id,
        };
        const total = await prisma_1.default.person.count({ where });
        const students = await prisma_1.default.person.findMany({
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        profileImage: true,
                        coverImage: true,
                        phoneNumber: true,
                        bio: true,
                        studentSelectLevel: true,
                    },
                },
                organization: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                fullName: true,
                                email: true,
                                profileImage: true,
                            },
                        },
                    },
                },
            },
            skip,
            take: limit,
            orderBy: { createdAt: "desc" },
        });
        return {
            data: students,
            meta: { page, limit, total },
        };
    }
    const total = await prisma_1.default.person.count({
        where: {
            organizationId: { not: null },
        },
    });
    const students = await prisma_1.default.person.findMany({
        where: {
            organizationId: { not: null },
        },
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    coverImage: true,
                    phoneNumber: true,
                    bio: true,
                    studentSelectLevel: true,
                },
            },
            organization: {
                include: {
                    user: {
                        select: {
                            id: true,
                            fullName: true,
                            email: true,
                            profileImage: true,
                        },
                    },
                },
            },
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
    });
    return {
        data: students,
        meta: { page, limit, total },
    };
};
const getAllUserBaseOrganizations = async (params) => {
    const page = params?.page ? Number(params.page) : 1;
    const limit = params?.limit ? Number(params.limit) : 10;
    const skip = (page - 1) * limit;
    const total = await prisma_1.default.person.count({
        where: {
            organizationId: { not: null },
        },
    });
    const users = await prisma_1.default.person.findMany({
        where: {
            organizationId: { not: null },
        },
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    coverImage: true,
                    phoneNumber: true,
                    bio: true,
                    studentSelectLevel: true,
                    professionSelectRole: true,
                    role: true,
                    status: true,
                },
            },
            organization: {
                include: {
                    user: {
                        select: {
                            id: true,
                            fullName: true,
                            email: true,
                            profileImage: true,
                            role: true,
                        },
                    },
                },
            },
        },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
    });
    return {
        data: users,
        meta: { page, limit, total },
    };
};
exports.userService = {
    createUser,
    getUsers,
    setRole,
    ZipCodeToLatLong,
    getLatLong,
    toggleVisibility,
    updateProfile,
    updateOrganization,
    getAllShop,
    getAllSchool,
    getAllOrganization,
    getStudentCountBasedOnProgress,
    getAllStudentBySchool,
    getAllUserBaseOrganizations,
};
