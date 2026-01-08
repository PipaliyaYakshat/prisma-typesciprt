import httpStatus from 'http-status';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import {CreateLevelData ,RequesterContext ,UpdateLevelData} from "./Level.interface";

const createLevel = async (data: CreateLevelData, requester: RequesterContext) => {
  try {
    const result = await prisma.level.create({
      data: ({
        ...data,
        createdById: requester.id,
      } as any),
    });
    return result;
  } catch (error: any) {
    if (error?.code === 'P2002') {
      throw new ApiError(
        httpStatus.CONFLICT,
        'Level with this title already exists'
      );
    }
    throw error;
  }
};

const getLevelList = async () => {
  const result = await prisma.level.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return result;
};

const getLevelById = async (id: string) => {
  const result = await prisma.level.findUnique({ where: { id } });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Level not found');
  }
  return result;
};

const updateLevel = async (id: string, data: UpdateLevelData, requester: RequesterContext) => {
  try {
    const existingLevel = (await prisma.level.findUnique({ where: { id } })) as any;
    if (!existingLevel) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Level not found');
    }

    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isOwner = existingLevel.createdById === requester.id;
    if (!isAdmin && !isOwner) {
      throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can update');
    }

    const result = await prisma.level.update({
      where: { id },
      data,
    });
    return result;
  } catch (error: any) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error?.code === 'P2002') {
      throw new ApiError(
        httpStatus.CONFLICT,
        'Level with this title already exists'
      );
    }
    throw error;
  }
};

const deleteLevel = async (id: string, requester: RequesterContext) => {
  const existingLevel = (await prisma.level.findUnique({ where: { id } })) as any;
  if (!existingLevel) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Level not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existingLevel.createdById === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can delete');
  }

  const deletedItem = await prisma.level.delete({
    where: { id },
  });

  return deletedItem;
};

export const levelService = {
  createLevel,
  getLevelList,
  getLevelById,
  updateLevel,
  deleteLevel,
};