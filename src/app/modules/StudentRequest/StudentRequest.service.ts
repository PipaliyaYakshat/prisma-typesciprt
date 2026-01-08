import httpStatus from 'http-status';
import { NotificationType } from '@prisma/client';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import { notifyUsers } from '../../../shared/notificationDispatcher';
import {CreateStudentRequestData,RequesterContext,UpdateStudentRequestData,UpdateStatusData,FilterOptions} from './StudentRequest.interface'

const createStudentRequest = async (
  data: CreateStudentRequestData,
  requester: RequesterContext
) => {
  try {
    if (requester.role !== 'STUDENT') {
      throw new ApiError(
        httpStatus.FORBIDDEN,
        'Only students are allowed to create student requests'
      );
    }

    const school = await prisma.user.findUnique({
      where: { id: data.schoolId },
    });

    if (!school) {
      throw new ApiError(httpStatus.NOT_FOUND, 'School not found');
    }

    if (school.role !== 'SCHOOL') {
      throw new ApiError(httpStatus.BAD_REQUEST, 'User is not a school');
    }

    const existingRequest = await prisma.studentRequest.findUnique({
      where: {
        studentId_schoolId: {
          studentId: requester.id,
          schoolId: data.schoolId,
        },
      },
    });

    if (existingRequest) {
      throw new ApiError(
        httpStatus.CONFLICT,
        'Request already exists for this school'
      );
    }

    if (!data.level?.trim()) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Level is required');
    }

    const result = await prisma.studentRequest.create({
      data: {
        studentId: requester.id,
        schoolId: data.schoolId,
        level: data.level.trim(),
        progress: 'ENROLLED',
      },
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            email: true,
            profileImage: true,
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
  } catch (error: any) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error?.code === 'P2002') {
      throw new ApiError(
        httpStatus.CONFLICT,
        'Request already exists for this school'
      );
    }

    throw error;
  }
};

const getStudentRequestList = async (filters: FilterOptions = {}) => {
  const where: any = {};

  if (filters.studentId) {
    where.studentId = filters.studentId;
  }

  if (filters.schoolId) {
    where.schoolId = filters.schoolId;
  }

  if (filters.status) {
    where.status = filters.status;
  }

  const result = await prisma.studentRequest.findMany({
    where,
    include: {
      student: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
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
    orderBy: { createdAt: 'desc' },
  });

  return result;
};

const getStudentRequestById = async (id: string) => {
  const result = await prisma.studentRequest.findUnique({
    where: { id },
    include: {
      student: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
          phoneNumber: true,
          bio: true,
        },
      },
      school: {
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
    throw new ApiError(httpStatus.NOT_FOUND, 'Student request not found');
  }

  return result;
};

const updateStudentRequest = async (
  id: string,
  data: UpdateStudentRequestData,
  requester: RequesterContext
) => {
  try {
    const existingRequest = await prisma.studentRequest.findUnique({
      where: { id },
      include: {
        student: true,
        school: true,
      },
    });

    if (!existingRequest) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Student request not found');
    }

    const isStudent = existingRequest.studentId === requester.id;

    if (requester.role !== 'STUDENT' || !isStudent) {
      throw new ApiError(
        httpStatus.FORBIDDEN,
        'Only the student can update their request'
      );
    }

    if (!data.level?.trim()) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Level is required');
    }

    const result = await prisma.studentRequest.update({
      where: { id },
      data: {
        level: data.level.trim(),
      },
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            email: true,
            profileImage: true,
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
  } catch (error: any) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw error;
  }
};

const deleteStudentRequest = async (id: string, requester: RequesterContext) => {
  const existingRequest = await prisma.studentRequest.findUnique({
    where: { id },
  });

  if (!existingRequest) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Student request not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isStudent = existingRequest.studentId === requester.id;
  const isSchool = existingRequest.schoolId === requester.id;

  if (!isAdmin && !isStudent && !isSchool) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'Forbidden: only student, school, or admin can delete'
    );
  }

  const deletedItem = await prisma.studentRequest.delete({
    where: { id },
  });

  return deletedItem;
};

const updateStudentRequestStatus = async (
  id: string,
  data: UpdateStatusData,
  requester: RequesterContext
) => {
  try {
    const existingRequest = await prisma.studentRequest.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            email: true,
            address: true,
            bio: true,
          },
        },
        school: {
          include: {
            organization: true,
          },
        },
      },
    });

    if (!existingRequest) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Student request not found');
    }
    const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
    const isSchool = existingRequest.schoolId === requester.id;

    if (!isAdmin && !isSchool) {
      throw new ApiError(
        httpStatus.FORBIDDEN,
        'Forbidden: only school or admin can update status'
      );
    }

    const result = await prisma.studentRequest.update({
      where: { id },
      data: {
        status: data.status,
        progress: data.progress,
      },
      include: {
        student: {
          select: {
            id: true,
            fullName: true,
            email: true,
            profileImage: true,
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

    // Notify followers when student progress becomes LICENSED
    if (data.progress === 'LICENSED') {
      const student = result.student;
      const school = result.school;

      const followers = await prisma.follower.findMany({
        where: {
          followingId: student.id,
          follower: {
            fcmToken: { not: null },
          },
        },
        select: {
          follower: { select: { id: true } },
        },
      });

      const receiverIds = followers
        .map(f => f.follower.id)
        .filter(id => id !== requester.id);

      if (receiverIds.length > 0) {
        await notifyUsers({
          title: 'Licensed Student 🎓',
          body: `${student.fullName} has officially been licensed by ${school.fullName}.`,
          receiverIds,
          senderId: requester.id,
          type: NotificationType.LICENSED,
        });
      }
      // console.log("receiverIds ==>> ",receiverIds);
      // console.log("requester.id ==>> ",requester.id)
    }

    return result;
  } catch (error: any) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw error;
  }
};

export const studentRequestService = {
  createStudentRequest,
  getStudentRequestList,
  getStudentRequestById,
  updateStudentRequest,
  updateStudentRequestStatus,
  deleteStudentRequest,
};

