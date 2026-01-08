import httpStatus from 'http-status';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import { RequesterContext, SendFollowRequestData } from './Follow.interface';
import { NotificationType, RequestStatus } from '@prisma/client';
import { notifyUser } from '../../../shared/notificationDispatcher';

const db = prisma as any;

const sendFollowRequest = async (data: SendFollowRequestData, requester: RequesterContext) => {
  if (data.followingId === requester.id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Cannot follow yourself');
  }

  const targetUser = await db.user.findUnique({
    where: { id: data.followingId },
  });
  if (!targetUser || targetUser.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const existingRequest = await db.follower.findUnique({
    where: {
      followerId_followingId: {
        followerId: requester.id,
        followingId: data.followingId,
      },
    },
  });

  if (existingRequest) {
    if (existingRequest.status === RequestStatus.PENDING) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Follow request already pending');
    }
    if (existingRequest.status === RequestStatus.ACCEPTED) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Already following this user');
    }
    const result = await db.follower.update({
      where: { id: existingRequest.id },
      data: { status: RequestStatus.PENDING },
      include: {
        follower: {
          select: {
            id: true,
            fullName: true,
            email: true,
            profileImage: true,
          },
        },
        following: {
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
  }

  const result = await db.follower.create({
    data: {
      followerId: requester.id,
      followingId: data.followingId,
      status: RequestStatus.PENDING,
    },
    include: {
      follower: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      },
      following: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      },
    },
  });

  const followerName = (result.follower as any)?.fullName;
  await notifyUser({
    title: 'New follow request',
    body: followerName ? `${followerName} wants to follow you.` : 'You have a new follow request.',
    receiverId: data.followingId,
    senderId: requester.id,
    type: NotificationType.FOLLOW,
  });
  return result;
};

const acceptFollowRequest = async (id: string, requester: RequesterContext) => {
  const followRequest = await db.follower.findUnique({
    where: { id },
  });

  if (!followRequest) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Follow request not found');
  }

  if (followRequest.followingId !== requester.id) {
    throw new ApiError(httpStatus.FORBIDDEN, 'You can only accept requests sent to you');
  }

  if (followRequest.status === RequestStatus.ACCEPTED) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Request already accepted');
  }

  const result = await db.follower.update({
    where: { id },
    data: { status: RequestStatus.ACCEPTED },
    include: {
      follower: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      },
      following: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      },
    },
  });

  const followingName = (result.following as any)?.fullName;
  await notifyUser({
    title: 'Follow request accepted',
    body: followingName
      ? `${followingName} accepted your follow request.`
      : 'Your follow request was accepted.',
    receiverId: result.follower.id,
    senderId: requester.id,
    type: NotificationType.FOLLOW,
  });
  return result;
};

const rejectFollowRequest = async (id: string, requester: RequesterContext) => {
  const followRequest = await db.follower.findUnique({
    where: { id },
  });

  if (!followRequest) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Follow request not found');
  }

  if (followRequest.followingId !== requester.id) {
    throw new ApiError(httpStatus.FORBIDDEN, 'You can only reject requests sent to you');
  }

  if (followRequest.status === RequestStatus.DECLINED) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Request already declined');
  }

  const result = await db.follower.update({
    where: { id },
    data: { status: RequestStatus.DECLINED },
    include: {
      follower: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
        },
      },
      following: {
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

const getAllPendingRequests = async (requester: RequesterContext) => {
  const result = await db.follower.findMany({
    where: {
      followingId: requester.id,
      status: RequestStatus.PENDING,
    },
    orderBy: { createdAt: 'desc' },
    include: {
      follower: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
          bio: true,
        },
      },
    },
  });
  return result;
};

const getFollowersListByUserId = async (userId: string) => {
  const user = await db.user.findUnique({
    where: { id: userId },
  });
  if (!user || user.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const followers = await db.follower.findMany({
    where: {
      followingId: userId,
      status: RequestStatus.ACCEPTED,
    },
    include: {
      follower: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
          bio: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return followers.map((f: any) => f.follower);
};

const getFollowingListByUserId = async (userId: string) => {
  const user = await db.user.findUnique({
    where: { id: userId },
  });
  if (!user || user.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const following = await db.follower.findMany({
    where: {
      followerId: userId,
      status: RequestStatus.ACCEPTED,
    },
    include: {
      following: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
          bio: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return following.map((f: any) => f.following);
};

const getAllPendingRequestsCount = async (requester: RequesterContext) => {
  const count = await db.follower.count({
    where: {
      followingId: requester.id,
      status: RequestStatus.PENDING,
    },
  });
  return { count };
};

const getAllFollowersCount = async (userId: string) => {
  const user = await db.user.findUnique({
    where: { id: userId },
  });
  if (!user || user.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const count = await db.follower.count({
    where: {
      followingId: userId,
      status: RequestStatus.ACCEPTED,
    },
  });
  return { count };
};

const getFollowersList = async (requester: RequesterContext) => {
  const result = await db.follower.findMany({
    where: {
      followingId: requester.id,
      status: RequestStatus.ACCEPTED,
    },
    orderBy: { createdAt: 'desc' },
    include: {
      follower: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
          bio: true,
          professionSelectRole: true,
          studentSelectLevel: true,
        },
      },
    },
  });
  return result.map((f: any) => f.follower);
};

const getFollowingList = async (requester: RequesterContext) => {
  const result = await db.follower.findMany({
    where: {
      followerId: requester.id,
      status: RequestStatus.ACCEPTED,
    },
    orderBy: { createdAt: 'desc' },
    include: {
      following: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
          bio: true,
          professionSelectRole: true,
          studentSelectLevel: true,
        },
      },
    },
  });
  return result.map((f: any) => f.following);
};

const deleteFollowRequest = async (id: string, requester: RequesterContext) => {
  const followRequest = await db.follower.findUnique({ where: { id } });
  if (!followRequest) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Follow request not found');
  }

  if (followRequest.status !== RequestStatus.PENDING) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Only pending requests can be deleted');
  }

  if (followRequest.followerId !== requester.id && followRequest.followingId !== requester.id) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Not authorized to delete this request');
  }

  const deleted = await db.follower.delete({ where: { id } });
  return deleted;
};

export const followService = {
  sendFollowRequest,
  acceptFollowRequest,
  rejectFollowRequest,
  getAllPendingRequests,
  getFollowersListByUserId,
  getFollowingListByUserId,
  getAllPendingRequestsCount,
  getAllFollowersCount,
  getFollowersList,
  getFollowingList,
  deleteFollowRequest,
};

