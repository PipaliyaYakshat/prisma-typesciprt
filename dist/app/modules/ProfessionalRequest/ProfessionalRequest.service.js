"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.professionalRequestService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const ApiErrors_1 = __importDefault(require("../../../errors/ApiErrors"));
const createProfessionalRequest = async (data, requester) => {
    try {
        const organization = await prisma_1.default.user.findUnique({
            where: { id: data.shopId },
        });
        if (!organization) {
            throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Shop user not found');
        }
        if (requester.id === data.shopId) {
            throw new ApiErrors_1.default(http_status_1.default.BAD_REQUEST, 'Cannot send a request to yourself');
        }
        const requesterUser = await prisma_1.default.user.findUnique({
            where: { id: requester.id },
            select: { role: true },
        });
        if (!requesterUser || requesterUser.role !== 'PROFESSIONAL') {
            throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Only professionals can send professional requests');
        }
        const existing = await prisma_1.default.professionalRequest.findUnique({
            where: {
                professionalId_organizationId: {
                    professionalId: requester.id,
                    organizationId: data.shopId,
                },
            },
        });
        if (existing) {
            throw new ApiErrors_1.default(http_status_1.default.CONFLICT, 'Request already exists for this shop');
        }
        const result = await prisma_1.default.professionalRequest.create({
            data: {
                professionalId: requester.id,
                organizationId: data.shopId,
            },
            include: {
                professional: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        profileImage: true,
                    },
                },
                organization: {
                    select: {
                        id: true,
                        fullName: true,
                        email: true,
                        profileImage: true,
                    },
                },
            },
        });
        return result;
    }
    catch (error) {
        if (error instanceof ApiErrors_1.default) {
            throw error;
        }
        if (error?.code === 'P2002') {
            throw new ApiErrors_1.default(http_status_1.default.CONFLICT, 'Request already exists for this shop');
        }
        throw error;
    }
};
const getProfessionalRequestList = async (filters = {}) => {
    const where = {};
    if (filters.professionalId) {
        where.professionalId = filters.professionalId;
    }
    if (filters.organizationId) {
        where.organizationId = filters.organizationId;
    }
    if (filters.status) {
        where.status = filters.status;
    }
    const result = await prisma_1.default.professionalRequest.findMany({
        where,
        include: {
            professional: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
            organization: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
        },
        orderBy: { createdAt: 'desc' },
    });
    return result;
};
const getProfessionalRequestById = async (id) => {
    const result = await prisma_1.default.professionalRequest.findUnique({
        where: { id },
        include: {
            professional: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    phoneNumber: true,
                    bio: true,
                },
            },
            organization: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                    phoneNumber: true,
                    bio: true,
                },
            },
        },
    });
    if (!result) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Professional request not found');
    }
    return result;
};
const deleteProfessionalRequest = async (id, requester) => {
    const existing = await prisma_1.default.professionalRequest.findUnique({
        where: { id },
    });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Professional request not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isProfessional = existing.professionalId === requester.id;
    const isOrganization = existing.organizationId === requester.id;
    if (!isAdmin && !isProfessional && !isOrganization) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only professional, organization, or admin can delete');
    }
    const deleted = await prisma_1.default.professionalRequest.delete({ where: { id } });
    return deleted;
};
const updateProfessionalRequestStatus = async (id, data, requester) => {
    const existing = await prisma_1.default.professionalRequest.findUnique({
        where: { id },
        include: {
            professional: true,
            organization: true,
        },
    });
    if (!existing) {
        throw new ApiErrors_1.default(http_status_1.default.NOT_FOUND, 'Professional request not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOrganization = existing.organizationId === requester.id;
    if (!isAdmin && !isOrganization) {
        throw new ApiErrors_1.default(http_status_1.default.FORBIDDEN, 'Forbidden: only organization or admin can update status');
    }
    const result = await prisma_1.default.professionalRequest.update({
        where: { id },
        data: {
            status: data.status,
        },
        include: {
            professional: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
            organization: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    profileImage: true,
                },
            },
        },
    });
    if (data.status === 'ACCEPTED') {
        let organization = await prisma_1.default.organization.findUnique({
            where: { userId: existing.organizationId },
        });
        if (!organization) {
            const orgUser = existing.organization;
            organization = await prisma_1.default.organization.create({
                data: {
                    userId: existing.organizationId,
                    description: orgUser?.bio || '',
                    location: orgUser?.address || '',
                    website: '',
                    phoneNumber: orgUser?.phoneNumber || '',
                },
            });
        }
        const existingPerson = await prisma_1.default.person.findUnique({
            where: { userId: existing.professionalId },
        });
        const profUser = existing.professional;
        if (existingPerson) {
            await prisma_1.default.person.update({
                where: { userId: existing.professionalId },
                data: {
                    organizationId: organization.id,
                    level: '',
                    progress: 'PROFESSIONAL',
                    workPlace: existing.organization?.address || '',
                    studyAt: '',
                    liveIn: profUser?.address || '',
                    bio: profUser?.bio || '',
                },
            });
        }
        else {
            await prisma_1.default.person.create({
                data: {
                    userId: existing.professionalId,
                    organizationId: organization.id,
                    level: '',
                    progress: 'PROFESSIONAL',
                    workPlace: existing.organization?.address || '',
                    studyAt: '',
                    liveIn: profUser?.address || '',
                    bio: profUser?.bio || '',
                },
            });
        }
    }
    return result;
};
exports.professionalRequestService = {
    createProfessionalRequest,
    getProfessionalRequestList,
    getProfessionalRequestById,
    updateProfessionalRequestStatus,
    deleteProfessionalRequest,
};
