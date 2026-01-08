import httpStatus from 'http-status';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import {RequesterContext,CreateResumeData,UpdateResumeData} from './Resume.interface'

const createResume = async (data: CreateResumeData, requester: RequesterContext) => {
  const existing = await prisma.resume.findUnique({ where: { userId: requester.id } });
  if (existing) {
    throw new ApiError(httpStatus.CONFLICT, 'Resume already exists for this user');
  }

  const result = await prisma.resume.create({
    data: {
      ...data,
      userId: requester.id,
    },
  });
  return result;
};

const getResumeList = async (filter?: { userId?: string }) => {
  const result = await prisma.resume.findMany({
    where: {
      userId: filter?.userId,
    },
    orderBy: { createdAt: 'desc' },
  });
  return result;
};

const getResumeByUserId = async (userId: string) => {
  const result = await prisma.resume.findUnique({ where: { userId } });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Resume not found');
  }
  return result;
};

const getMyResume = async (requester: RequesterContext) => {
  const result = await prisma.resume.findUnique({ where: { userId: requester.id } });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Resume not found');
  }
  return result;
};

const getResumeById = async (id: string) => {
  const result = await prisma.resume.findUnique({ where: { id } });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Resume not found');
  }
  return result;
};

const updateResume = async (
  id: string,
  data: UpdateResumeData,
  requester: RequesterContext
) => {
  const existing = await prisma.resume.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Resume not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.userId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'Forbidden: only owner or admin can update'
    );
  }

  const result = await prisma.resume.update({ where: { id }, data });
  return result;
};

const deleteResume = async (id: string, requester: RequesterContext) => {
  const existing = await prisma.resume.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Resume not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.userId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'Forbidden: only owner or admin can delete'
    );
  }

  const deleted = await prisma.resume.delete({ where: { id } });
  return deleted;
};

export const resumeService = {
  createResume,
  getResumeList,
  getResumeByUserId,
  getMyResume,
  getResumeById,
  updateResume,
  deleteResume,
};


