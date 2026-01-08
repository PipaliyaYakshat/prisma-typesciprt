import httpStatus from 'http-status';
import { NotificationType } from '@prisma/client';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import { notifyUser } from '../../../shared/notificationDispatcher';
import {RequesterContext} from './Like.interface'

const db = prisma as any;

const toggleLike = async (postId: string, requester: RequesterContext) => {
  const post = await db.post.findUnique({
    where: { id: postId },
    select: { id: true, userId: true, isDeleted: true },
  });

  if (!post || post.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "Post not found");
  }
  const existing = await db.like.findUnique({
    where: { userId_postId: { userId: requester.id, postId } },
  });
  if (existing) {
    await db.$transaction([
      db.like.delete({
        where: { id: existing.id },
      }),
      db.post.update({
        where: { id: postId },
        data: { likeCount: { decrement: 1 } },
      }),
    ]);

    if (post.userId && post.userId !== requester.id) {
      await db.notification.deleteMany({
        where: {
          receiverId: post.userId,
          senderId: requester.id,
          type: NotificationType.LIKE,
        },
      });
    }

    const updated = await db.post.findUnique({ where: { id: postId } });

    return {
      liked: false,
      likeCount: updated?.likeCount ?? 0,
    };
  }
  await db.$transaction([
    db.like.create({
      data: { userId: requester.id, postId },
    }),
    db.post.update({
      where: { id: postId },
      data: { likeCount: { increment: 1 } },
    }),
  ]);

  const updated = await db.post.findUnique({ where: { id: postId } });
  if (post.userId && post.userId !== requester.id) {
    const liker = await db.user.findUnique({
      where: { id: requester.id },
      select: { fullName: true },
    });

    await notifyUser({
      title: "New like on your post",
      body: liker?.fullName
        ? `${liker.fullName} liked your post.`
        : "Someone liked your post.",
      receiverId: post.userId,
      senderId: requester.id,
      type: NotificationType.LIKE,
    });
  }

  return {
    liked: true,
    likeCount: updated?.likeCount ?? 0,
  };
};



const getAllMyLikeIds = async (requester: RequesterContext) => {
  const likes = await db.like.findMany({
    where: { userId: requester.id },
    select: { postId: true },
  });
  return likes.map((l: any) => l.postId);
};

const getLikeByPostId = async (postId: string) => {
  const likes = await db.like.findMany({
    where: { postId },
    include: { user: true },
    orderBy: { createdAt: 'desc' },
  });
  return likes;
};

export const likeService = {
  toggleLike,
  getAllMyLikeIds,
  getLikeByPostId,
};
