import httpStatus from 'http-status';
import { NotificationType, UserRole } from '@prisma/client';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import { notifyUsers } from '../../../shared/notificationDispatcher';
import { RequesterContext, CreateReportPostData, UpdateReportPostData } from './ReportPost.interface';

const db = prisma as any;

const createReportPost = async (data: CreateReportPostData, requester: RequesterContext) => {
  const post = await db.post.findUnique({
    where: { id: data.postId },
    select: {
      id: true,
      userId: true,
      isDeleted: true,
    },
  });

  if (!post || post.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "Post not found");
  }

  const result = await db.reportPost.create({
    data: {
      postId: data.postId,
      reason: data.reason,
      userId: requester.id,
    },
    include: {
      user: true,  
      post: true,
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
    .map((a:any) => a.id)
    .filter((id:string|undefined) => id !== requester.id);
  if (receiverIds.length > 0) {
    const reporterName = result.user?.fullName ?? "A user";

    await notifyUsers({
      title: "Post reported",
      body: `${reporterName} reported a post.`,
      receiverIds,
      senderId: requester.id,
      type: NotificationType.REPORT_POST,
    });
  }

  // console.log("receiverIds ==>> ",receiverIds);
  // console.log("senderId ==>> ",requester.id);

  return result;
};



const getReportPostById = async (id: string) => {
  const result = await db.reportPost.findUnique({
    where: { id },
    include: {
      user: true,
      post: true,
    },
  });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Report not found');
  }
  return result;
};

const getAllReportsByPostId = async (postId: string) => {
  const post = await db.post.findUnique({
    where: { id: postId },
  });
  if (!post) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Post not found');
  }

  const result = await db.reportPost.findMany({
    where: { postId },
    orderBy: { createdAt: 'desc' },
    include: {
      user: true,
      post: true,
    },
  });
  return result;
};

const updateReportPost = async (id: string, data: UpdateReportPostData, requester: RequesterContext) => {
  const existing = await db.reportPost.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Report not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.userId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can update');
  }

  const result = await db.reportPost.update({
    where: { id },
    data: {
      ...(data.reason !== undefined ? { reason: data.reason } : {}),
    },
    include: {
      user: true,
      post: true,
    },
  });
  return result;
};

const deleteReportPost = async (id: string, requester: RequesterContext) => {
  const existing = await db.reportPost.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Report not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.userId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can delete');
  }

  const result = await db.reportPost.delete({
    where: { id },
  });
  return result;
};

export const reportPostService = {
  createReportPost,
  getReportPostById,
  getAllReportsByPostId,
  updateReportPost,
  deleteReportPost,
};
