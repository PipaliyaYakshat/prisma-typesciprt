import httpStatus from 'http-status';
import { NotificationType } from '@prisma/client';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import { notifyUser } from '../../../shared/notificationDispatcher';
import { RequesterContext, CreateCommentData, UpdateCommentData } from './Comment.interface';

const db = prisma as any;

const createComment = async (data: CreateCommentData, requester: RequesterContext) => {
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

  const result = await db.comment.create({
    data: {
      text: data.text,
      postId: data.postId,
      userId: requester.id,
    },
    include: {
      user: true,
      post: true,
    },
  });

  const postOwnerId = post.userId;

  if (postOwnerId && postOwnerId !== requester.id) {
    const commenterName = result.user?.fullName ?? null;

    await notifyUser({
      title: "New comment on your post",
      body: commenterName
        ? `${commenterName} commented on your post.`
        : "Someone commented on your post.",
      receiverId: postOwnerId,
      senderId: requester.id,
      type: NotificationType.COMMENT,
    });
  }

  //   console.log("receiverIds ==>> ",postOwnerId);
  // console.log("requesterIds ==>> ",requester.id);

  return result;
};



const getCommentById = async (id: string) => {
  const result = await db.comment.findUnique({
    where: { id },
    include: {
      user: true,
      post: true,
    },
  });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Comment not found');
  }
  return result;
};

const getCommentsByPostId = async (postId: string) => {
  const post = await db.post.findUnique({
    where: { id: postId },
  });
  if (!post) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Post not found');
  }

  const result = await db.comment.findMany({
    where: { postId },
    orderBy: { createdAt: 'desc' },
    include: {
      user: true,
      post: true,
    },
  });
  return result;
};

const updateComment = async (id: string, data: UpdateCommentData, requester: RequesterContext) => {
  const existing = await db.comment.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Comment not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.userId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can update');
  }

  const result = await db.comment.update({
    where: { id },
    data: {
      ...(data.text !== undefined ? { text: data.text } : {}),
    },
    include: {
      user: true,
      post: true,
    },
  });
  return result;
};

const deleteComment = async (id: string, requester: RequesterContext) => {
  const existing = await db.comment.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Comment not found');
  }

  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.userId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can delete');
  }

  const result = await db.comment.delete({
    where: { id },
  });
  return result;
};

export const commentService = {
  createComment,
  getCommentById,
  getCommentsByPostId,
  updateComment,
  deleteComment,
};

