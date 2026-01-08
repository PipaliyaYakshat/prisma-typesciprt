import httpStatus from 'http-status';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import { RequesterContext, CreateGalleryData, UpdateGalleryData } from './Gallery.interface';

const db = prisma as any;

const createGallery = async (data: CreateGalleryData, requester: RequesterContext) => {
  const result = await db.gallery.create({
    data: {
      ...data,
      userId: requester.id,
    },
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
  });
  return result;
};

const getAllGalleries = async (filter?: { userId?: string }) => {
  const where: any = {};
  if (filter?.userId) {
    where.userId = filter.userId;
  }

  const result = await db.gallery.findMany({
    where,
    orderBy: { createdAt: 'desc' },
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
  });
  return result;
};

const getMyGalleries = async (requester: RequesterContext) => {
  const result = await db.gallery.findMany({
    where: { userId: requester.id },
    orderBy: { createdAt: 'desc' },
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
  });
  return result;
};

const getAllGalleriesByUserId = async (userId: string) => {
  const user = await db.user.findUnique({
    where: { id: userId },
  });
  if (!user || user.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const result = await db.gallery.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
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
  });
  return result;
};

const getGalleryById = async (id: string) => {
  const result = await db.gallery.findUnique({
    where: { id },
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
  });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Gallery item not found');
  }
  return result;
};

const updateGallery = async (id: string, data: UpdateGalleryData, requester: RequesterContext) => {
  const existing = await db.gallery.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Gallery item not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.userId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can update');
  }

  const result = await db.gallery.update({
    where: { id },
    data,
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
  });
  return result;
};

const deleteGallery = async (id: string, requester: RequesterContext) => {
  const existing = await db.gallery.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Gallery item not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.userId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can delete');
  }

  const result = await db.gallery.delete({
    where: { id },
  });
  return result;
};

export const galleryService = {
  createGallery,
  getAllGalleries,
  getMyGalleries,
  getAllGalleriesByUserId,
  getGalleryById,
  updateGallery,
  deleteGallery,
};

