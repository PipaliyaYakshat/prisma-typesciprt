import httpStatus from 'http-status';
import { NotificationType, RequestStatus } from '@prisma/client';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import { notifyUsers } from '../../../shared/notificationDispatcher';
import {RequesterContext,PostCategory,CreatePostData,UpdatePostData} from './Post.interface';
import { any } from 'zod';

const db = prisma as any;

const createPost = async (data: CreatePostData, requester: RequesterContext) => {
  const result = await db.post.create({
    data: {
      text: data.text ?? "",
      position: data.position ?? "",
      category: (data.category as any) ?? "NORMAL",
      photos: (data.photos ?? []) as any,
      videos: (data.videos ?? []) as any,
      userId: requester.id,
    },
  });

  const followers = await db.follower.findMany({
    where: {
      followingId: requester.id,
      status: RequestStatus.ACCEPTED,
      follower: {
        fcmToken: { not: null },
      },
    },
    select: {
      follower: {
        select: {
          id: true,
        },
      },
    },
  });

  const receiverIds = followers
    .map((f : any) => f.follower?.id)
    .filter((id : string|undefined): id is string => Boolean(id) && id !== requester.id);

  if (receiverIds.length > 0) {
    const creator = await db.user.findUnique({
      where: { id: requester.id },
      select: { fullName: true },
    });

    await notifyUsers({
      title: "New post available",
      body: creator?.fullName
        ? `${creator.fullName} just shared a new post.`
        : "Someone you follow just shared a new post.",
      receiverIds,
      senderId: requester.id,
      type: NotificationType.POST,
    });
  }
  // console.log("receiverIds ==>> ",receiverIds);
  // console.log("requesterIds ==>> ",requester.id);
  return result;
};


const getAllPosts = async () => {
  const result = await db.post.findMany({
    where: { isDeleted: false, isBlocked: false },
    orderBy: { createdAt: 'desc' },
    include: {
      user: true,
      likes: true,
    },
  });
  return result;
};

const getJobPosts = async () => {
  const result = await db.post.findMany({
    where: { isDeleted: false, isBlocked: false, category: 'HIRE' as any },
    orderBy: { createdAt: 'desc' },
    include: {
      user: true,
      likes: true,
    },
  });
  return result;
};

const getPostsByUserId = async (userId: string) => {
  const result = await db.post.findMany({
    where: { userId, isDeleted: false },
    orderBy: { createdAt: 'desc' },
    include: {
      user: true,
      likes: true,
    },
  });
  return result;
};

const getPostById = async (id: string) => {
  const existing = await db.post.findUnique({
    where: { id },
  });
  if (!existing || existing.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Post not found');
  }
  const updated = await db.post.update({
    where: { id },
    data: { viewCount: { increment: 1 } },
    include: {
      user: true,
      likes: true,
    },
  });
  return updated;
};

const updatePost = async (id: string, data: UpdatePostData, requester: RequesterContext) => {
  const existing = await db.post.findUnique({ where: { id } });
  if (!existing || existing.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Post not found');
  }
  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.userId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can update');
  }
  const result = await db.post.update({
    where: { id },
    data: {
      ...(data.text !== undefined ? { text: data.text } : {}),
      ...(data.position !== undefined ? { position: data.position } : {}),
      ...(data.category !== undefined ? { category: data.category as any } : {}),
      ...(data.photos !== undefined ? { photos: data.photos as any } : {}),
      ...(data.videos !== undefined ? { videos: data.videos as any } : {}),
      ...(data.isBlocked !== undefined ? { isBlocked: data.isBlocked } : {}),
    },
  });
  return result;
};

const deletePost = async (id: string, requester: RequesterContext) => {
  const existing = await db.post.findUnique({ where: { id } });
  if (!existing || existing.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Post not found');
  }
  const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
  const isOwner = existing.userId === requester.id;
  if (!isAdmin && !isOwner) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can delete');
  }
  const result = await db.post.update({
    where: { id },
    data: { isDeleted: true },
  });
  return result;
};

export const postService = {
  createPost,
  getAllPosts,
  getJobPosts,
  getPostsByUserId,
  getPostById,
  updatePost,
  deletePost,
};


