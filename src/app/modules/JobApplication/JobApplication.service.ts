import httpStatus from 'http-status';
import { NotificationType } from '@prisma/client';
import prisma from '../../../shared/prisma';
import ApiError from '../../../errors/ApiErrors';
import { notifyUser } from '../../../shared/notificationDispatcher';
import { RequesterContext, CreateJobApplicationData, UpdateJobApplicationData } from './JobApplication.interface';

const db = prisma as any;

const createApplication = async (data: CreateJobApplicationData, requester: RequesterContext) => {
  const post = await db.post.findUnique({
    where: { id: data.postId },
    select: {
      id: true,
      userId: true,
      category: true,
      isDeleted: true,
    },
  });

  if (!post || post.isDeleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "Post not found");
  }

  if (post.category !== "HIRE") {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Applications are allowed only for HIRE posts"
    );
  }

  const exists = await db.jobApplication.findUnique({
    where: {
      candidateId_postId: {
        candidateId: requester.id,
        postId: data.postId,
      },
    },
  });

  if (exists) {
    throw new ApiError(
      httpStatus.CONFLICT,
      "You already applied to this post"
    );
  }

  const result = await db.jobApplication.create({
    data: {
      candidateId: requester.id,
      postId: data.postId,
      fullName: data.fullName,
      email: data.email,
      phoneNumber: data.phoneNumber,
      collegeName: data.collegeName,
      yearsOfExperience: data.yearsOfExperience ?? null,
      expectedSalary: data.expectedSalary,
      location: data.location,
      resume: data.resume,
    },
  });

  if (post.userId && post.userId !== requester.id) {
    const applicantName = data.fullName ?? null;

    await notifyUser({
      title: "New job application",
      body: applicantName
        ? `${applicantName} applied to your job post.`
        : "You received a new job application.",
      receiverId: post.userId,
      senderId: requester.id,
      type: NotificationType.APPLICATION,
    });
  }

//   console.log("post.userId ==>> ",post.userId);
//   console.log("requesterIds ==>> ",requester.id);

  return result;
};



const getMyApplications = async (requester: RequesterContext) => {
	const applications = await db.jobApplication.findMany({
		where: { candidateId: requester.id },
		orderBy: { createdAt: 'desc' },
		include: {
			post: true,
		},
	});
	return applications;
};

const getApplicationsByPost = async (postId: string, requester: RequesterContext) => {
	const post = await db.post.findUnique({ where: { id: postId } });
	if (!post) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Post not found');
	}
	if ((post as any).category !== 'HIRE') {
		throw new ApiError(httpStatus.BAD_REQUEST, 'Applications are allowed only for HIRE posts');
	}
	const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
	const isOwner = (post as any).userId === requester.id;
	if (!isAdmin && !isOwner) {
		throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can view applications');
	}
	const applications = await db.jobApplication.findMany({
		where: { postId },
		orderBy: { createdAt: 'desc' },
		include: {
			candidate: true,
		},
	});
	return applications;
};

const getApplicationById = async (id: string, requester: RequesterContext) => {
	const app = await db.jobApplication.findUnique({ where: { id } });
	if (!app) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Application not found');
	}
	const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
	const isOwner = (app as any).candidateId === requester.id;
	if (!isAdmin && !isOwner) {
		throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden');
	}
	return app;
};

const updateApplication = async (id: string, data: UpdateJobApplicationData, requester: RequesterContext) => {
	const existing = await db.jobApplication.findUnique({ where: { id } });
	if (!existing) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Application not found');
	}
	const targetPost = await db.post.findUnique({ where: { id: (existing as any).postId } });
	if (!targetPost) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Post not found');
	}
	if ((targetPost as any).category !== 'HIRE') {
		throw new ApiError(httpStatus.BAD_REQUEST, 'Applications are allowed only for HIRE posts');
	}
	const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
	const isOwner = (existing as any).candidateId === requester.id;
	if (!isAdmin && !isOwner) {
		throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can update');
	}
	const updated = await db.jobApplication.update({
		where: { id },
		data: {
			...(data.fullName !== undefined ? { fullName: data.fullName } : {}),
			...(data.email !== undefined ? { email: data.email } : {}),
			...(data.phoneNumber !== undefined ? { phoneNumber: data.phoneNumber } : {}),
			...(data.collegeName !== undefined ? { collegeName: data.collegeName } : {}),
			...(data.yearsOfExperience !== undefined ? { yearsOfExperience: data.yearsOfExperience } : {}),
			...(data.expectedSalary !== undefined ? { expectedSalary: data.expectedSalary } : {}),
			...(data.location !== undefined ? { location: data.location } : {}),
			...(data.resume !== undefined ? { resume: data.resume } : {}),
		},
	});
	return updated;
};

const deleteApplication = async (id: string, requester: RequesterContext) => {
	const existing = await db.jobApplication.findUnique({ where: { id } });
	if (!existing) {
		throw new ApiError(httpStatus.NOT_FOUND, 'Application not found');
	}
	const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
	const isOwner = (existing as any).candidateId === requester.id;
	if (!isAdmin && !isOwner) {
		throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden: only owner or admin can delete');
	}
	const deleted = await db.jobApplication.delete({ where: { id } });
	return deleted;
};

const getAllApplications = async (
	requester: RequesterContext,
	filter?: { postId?: string; candidateId?: string }
) => {
	const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';
	const whereBase: any = {
		...(filter?.postId ? { postId: filter.postId } : {}),
		...(filter?.candidateId ? { candidateId: filter.candidateId } : {}),
		post: {
			...(filter?.postId ? {} : {}),
			category: 'HIRE',
			...(isAdmin ? {} : { userId: requester.id }),
		},
	};

	const items = await db.jobApplication.findMany({
		where: whereBase,
		orderBy: { createdAt: 'desc' },
		include: { candidate: true, post: true },
	});
	return items;
};

export const jobApplicationService = {
	createApplication,
	getMyApplications,
	getApplicationsByPost,
	getApplicationById,
	updateApplication,
	deleteApplication,
	getAllApplications,
};


