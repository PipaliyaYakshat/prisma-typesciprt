import httpStatus from 'http-status';
import { NotificationType } from '@prisma/client';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import { notifyUsers } from '../../../shared/notificationDispatcher';
import { RequesterContext, CreateRisingStarData, UpdateRisingStarData } from './RisingStar.interface';

const db = prisma as any;

const createRisingStar = async (data: CreateRisingStarData, requester: RequesterContext) => {
  const student = await db.user.findUnique({
    where: { id: data.studentId },
    select: { id: true, role: true, fullName: true, isDeleted: true }
  });

  if (!student || student.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "Student not found");
  }
  if (student.role !== "STUDENT") {
    throw new ApiError(httpStatus.BAD_REQUEST, "Student ID must belong to a STUDENT");
  }

  const school = await db.user.findUnique({
    where: { id: data.schoolId },
    select: { id: true, role: true, fullName: true, isDeleted: true }
  });

  if (!school || school.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "School not found");
  }
  if (school.role !== "SCHOOL") {
    throw new ApiError(httpStatus.BAD_REQUEST, "School ID must belong to a SCHOOL");
  }

  const existing = await db.risingStar.findFirst({
    where: {
      studentId: data.studentId,
      schoolId: data.schoolId,
    },
  });

  if (existing) {
    throw new ApiError(
      httpStatus.CONFLICT,
      "Rising star already exists for this student-school pair"
    );
  }

  const result = await db.risingStar.create({
    data: {
      studentId: data.studentId,
      schoolId: data.schoolId,
    },
    include: {
      student: true,
      school: true,
    },
  });

  const followers = await db.follower.findMany({
    where: {
      followingId: data.studentId,
      follower: {
        fcmToken: { not: null },
      },
    },
    select: {
      follower: { select: { id: true } },
    },
  });

  const receiverIds = followers
    .map((f:any) => f.follower.id)
    .filter((id:string|undefined) => id !== school.id);

  if (receiverIds.length > 0) {
    await notifyUsers({
      title: "Rising Star Alert 🌟",
      body: `${student.fullName} has been recognized as a Rising Star by ${school.fullName}.`,
      receiverIds,
      senderId: school.id,
      type: NotificationType.RISING_STAR,
    });
  }

  return result;
};


const getAllRisingStars = async (filter?: { studentId?: string; schoolId?: string }) => {
  const where: any = {};
  if (filter?.studentId) {
    where.studentId = filter.studentId;
  }
  if (filter?.schoolId) {
    where.schoolId = filter.schoolId;
  }

  const result = await db.risingStar.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      student: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
          studentSelectLevel: true,
        },
      },
      school: {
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

const getRisingStarById = async (id: string) => {
  const result = await db.risingStar.findUnique({
    where: { id },
    include: {
      student: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
          studentSelectLevel: true,
        },
      },
      school: {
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
    throw new ApiError(httpStatus.NOT_FOUND, 'Rising star not found');
  }
  return result;
};

const updateRisingStar = async (id: string, data: UpdateRisingStarData, requester: RequesterContext) => {
  const existing = await db.risingStar.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Rising star not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isSchoolOwner = existing.schoolId === requester.id;
  if (!isAdmin && !isSchoolOwner) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only school owner or admin can update');
  }

  if (data.studentId) {
    const student = await db.user.findUnique({
      where: { id: data.studentId },
    });
    if (!student || student.isDeleted || student.role !== 'STUDENT') {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid student ID');
    }
  }

  if (data.schoolId) {
    const school = await db.user.findUnique({
      where: { id: data.schoolId },
    });
    if (!school || school.isDeleted || school.role !== 'SCHOOL') {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid school ID');
    }
  }

  const result = await db.risingStar.update({
    where: { id },
    data: {
      ...(data.studentId !== undefined ? { studentId: data.studentId } : {}),
      ...(data.schoolId !== undefined ? { schoolId: data.schoolId } : {}),
    },
    include: {
      student: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
          studentSelectLevel: true,
        },
      },
      school: {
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

const deleteRisingStar = async (id: string, requester: RequesterContext) => {
  const existing = await db.risingStar.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Rising star not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isSchoolOwner = existing.schoolId === requester.id;
  if (!isAdmin && !isSchoolOwner) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only school owner or admin can delete');
  }

  const result = await db.risingStar.delete({
    where: { id },
  });
  return result;
};

export const risingStarService = {
  createRisingStar,
  getAllRisingStars,
  getRisingStarById,
  updateRisingStar,
  deleteRisingStar,
};

