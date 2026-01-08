import httpStatus from 'http-status';
import { NotificationType, UserRole } from '@prisma/client';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import { notifyUsers } from '../../../shared/notificationDispatcher';
import { RequesterContext, CreateReportUserData, UpdateReportUserData } from './ReportUser.interface';

const db = prisma as any;

// const createReportUser = async (data: CreateReportUserData, requester: RequesterContext) => {
//   // Check if reported user exists
//   const reportedUser = await db.user.findUnique({
//     where: { id: data.reportedId },
//   });
//   if (!reportedUser || reportedUser.isDeleted) {
//     throw new ApiError(httpStatus.NOT_FOUND, 'Reported user not found');
//   }

//   // Prevent self-reporting
//   if (data.reportedId === requester.id) {
//     throw new ApiError(httpStatus.BAD_REQUEST, 'Cannot report yourself');
//   }

//   const result = await db.reportUser.create({
//     data: {
//       reportedId: data.reportedId,
//       reason: data.reason,
//       reporterId: requester.id,
//     },
//     include: {
//       reporter: {
//         select: {
//           id: true,
//           fullName: true,
//           email: true,
//           profileImage: true,
//         },
//       },
//       reported: {
//         select: {
//           id: true,
//           fullName: true,
//           email: true,
//           profileImage: true,
//         },
//       },
//     },
//   });
//   const admins = await db.user.findMany({
//     where: {
//       role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] },
//       fcmToken: { not: null },
//     },
//     select: { id: true },
//   });
//   await notifyUsers({
//     title: 'User reported',
//     body: `${(result.reporter as any)?.fullName ?? 'A user'} reported ${(result.reported as any)?.fullName ?? 'a user'}.`,
//     receiverIds: admins
//       .map((admin: any) => admin.id)
//       .filter((id: string) => id !== requester.id),
//     senderId: requester.id,
//     type: NotificationType.REPORT_USER,
//   });
//   return result;
// };


const createReportUser = async (data: CreateReportUserData, requester: RequesterContext) => {
  const reportedUser = await db.user.findUnique({
    where: { id: data.reportedId },
    select: {
      id: true,
      fullName: true,
      isDeleted: true,
    },
  });

  if (!reportedUser || reportedUser.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "Reported user not found");
  }

  if (data.reportedId === requester.id) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Cannot report yourself");
  }

  const result = await db.reportUser.create({
    data: {
      reportedId: data.reportedId,
      reason: data.reason,
      reporterId: requester.id,
    },
    include: {
      reporter: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      },
      reported: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      },
    },
  });

  const admins = await db.user.findMany({
    where: {
      role: { in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] },
      fcmToken: { not: null },
    },
    select: { id: true },
  });

  const receiverIds = admins
    .map((a: any) => a.id)
    .filter((id: string | undefined) => id !== requester.id);

  if (receiverIds.length > 0) {
    const reporterName = result.reporter?.fullName ?? "A user";
    const reportedName = result.reported?.fullName ?? "a user";

    await notifyUsers({
      title: "User reported",
      body: `${reporterName} reported ${reportedName}.`,
      receiverIds,
      senderId: requester.id,
      type: NotificationType.REPORT_USER,
    });
  }

  console.log("receiverIds ==>> ", receiverIds);
  console.log("senderId ==>> ", requester.id);

  return result;
};



const getAllReportUsers = async (filter?: { reportedId?: string; reporterId?: string }) => {
  const where: any = {};
  if (filter?.reportedId) {
    where.reportedId = filter.reportedId;
  }
  if (filter?.reporterId) {
    where.reporterId = filter.reporterId;
  }

  const result = await db.reportUser.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      reporter: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      },
      reported: {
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

const getReportUserById = async (id: string) => {
  const result = await db.reportUser.findUnique({
    where: { id },
    include: {
      reporter: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      },
      reported: {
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
    throw new ApiError(httpStatus.NOT_FOUND, 'Report not found');
  }
  return result;
};

const updateReportUser = async (id: string, data: UpdateReportUserData, requester: RequesterContext) => {
  const existing = await db.reportUser.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Report not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.reporterId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can update');
  }

  const result = await db.reportUser.update({
    where: { id },
    data: {
      ...(data.reason !== undefined ? { reason: data.reason } : {}),
    },
    include: {
      reporter: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      },
      reported: {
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

const deleteReportUser = async (id: string, requester: RequesterContext) => {
  const existing = await db.reportUser.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Report not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.reporterId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can delete');
  }

  const result = await db.reportUser.delete({
    where: { id },
  });
  return result;
};

export const reportUserService = {
  createReportUser,
  getAllReportUsers,
  getReportUserById,
  updateReportUser,
  deleteReportUser,
};
