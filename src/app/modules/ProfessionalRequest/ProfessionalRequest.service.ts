import httpStatus from 'http-status';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import {
  CreateProfessionalRequestData,
  FilterOptions,
  RequesterContext,
  UpdateStatusData,
} from './ProfessionalRequest.interface';

const createProfessionalRequest = async (
  data: CreateProfessionalRequestData,
  requester: RequesterContext
) => {
  try {
    const organization = await prisma.user.findUnique({
      where: { id: data.shopId },
    });

    if (!organization) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Shop user not found');
    }

    if (requester.id === data.shopId) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'Cannot send a request to yourself'
      );
    }

    const requesterUser = await prisma.user.findUnique({
      where: { id: requester.id },
      select: { role: true },
    });

    if (!requesterUser || requesterUser.role !== 'PROFESSIONAL') {
      throw new ApiError(
        httpStatus.FORBIDDEN,
        'Only professionals can send professional requests'
      );
    }

    const existing = await prisma.professionalRequest.findUnique({
      where: {
        professionalId_organizationId: {
          professionalId: requester.id,
          organizationId: data.shopId,
        },
      },
    });
    if (existing) {
      throw new ApiError(
        httpStatus.CONFLICT,
        'Request already exists for this shop'
      );
    }

    const result = await prisma.professionalRequest.create({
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
  } catch (error: any) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error?.code === 'P2002') {
      throw new ApiError(
        httpStatus.CONFLICT,
        'Request already exists for this shop'
      );
    }
    throw error;
  }
};

const getProfessionalRequestList = async (filters: FilterOptions = {}) => {
  const where: any = {};
  if (filters.professionalId) {
    where.professionalId = filters.professionalId;
  }
  if (filters.organizationId) {
    where.organizationId = filters.organizationId;
  }
  if (filters.status) {
    where.status = filters.status;
  }
  const result = await prisma.professionalRequest.findMany({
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

const getProfessionalRequestById = async (id: string) => {
  const result = await prisma.professionalRequest.findUnique({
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
    throw new ApiError(httpStatus.NOT_FOUND, 'Professional request not found');
  }
  return result;
};

const deleteProfessionalRequest = async (
  id: string,
  requester: RequesterContext
) => {
  const existing = await prisma.professionalRequest.findUnique({
    where: { id },
  });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Professional request not found');
  }
  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isProfessional = existing.professionalId === requester.id;
  const isOrganization = existing.organizationId === requester.id;
  if (!isAdmin && !isProfessional && !isOrganization) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'Forbidden: only professional, organization, or admin can delete'
    );
  }
  const deleted = await prisma.professionalRequest.delete({ where: { id } });
  return deleted;
};

const updateProfessionalRequestStatus = async (
  id: string,
  data: UpdateStatusData,
  requester: RequesterContext
) => {
  const existing = await prisma.professionalRequest.findUnique({
    where: { id },
    include: {
      professional: true,
      organization: true,
    },
  });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Professional request not found');
  }
  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOrganization = existing.organizationId === requester.id;
  if (!isAdmin && !isOrganization) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'Forbidden: only organization or admin can update status'
    );
  }
  const result = await prisma.professionalRequest.update({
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
    let organization = await prisma.organization.findUnique({
      where: { userId: existing.organizationId },
    });
    if (!organization) {
      const orgUser = existing.organization;
      organization = await prisma.organization.create({
        data: {
          userId: existing.organizationId,
          description: (orgUser as any)?.bio || '',
          location: (orgUser as any)?.address || '',
          website: '',
          phoneNumber: (orgUser as any)?.phoneNumber || '',
        },
      });
    }
    const existingPerson = await prisma.person.findUnique({
      where: { userId: existing.professionalId },
    });
    const profUser = existing.professional as any;
    if (existingPerson) {
      await prisma.person.update({
        where: { userId: existing.professionalId },
        data: {
          organizationId: organization.id,
          level: '',
          progress: 'PROFESSIONAL',
          workPlace: (existing.organization as any)?.address || '',
          studyAt: '',
          liveIn: profUser?.address || '',
          bio: profUser?.bio || '',
        },
      });
    } else {
      await prisma.person.create({
        data: {
          userId: existing.professionalId,
          organizationId: organization.id,
          level: '',
          progress: 'PROFESSIONAL',
          workPlace: (existing.organization as any)?.address || '',
          studyAt: '',
          liveIn: profUser?.address || '',
          bio: profUser?.bio || '',
        },
      });
    }
  }
  return result;
};

export const professionalRequestService = {
  createProfessionalRequest,
  getProfessionalRequestList,
  getProfessionalRequestById,
  updateProfessionalRequestStatus,
  deleteProfessionalRequest,
};


