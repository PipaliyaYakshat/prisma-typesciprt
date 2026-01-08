import httpStatus from "http-status";
import ApiError from "../../../errors/ApiErrors";
import prisma from "../../../shared/prisma";
import { PostCategory, UserRole, UserStatus } from "@prisma/client";

const adminSelectFields = {
  id: true,
  fullName: true,
  email: true,
  role: true,
  status: true,
  profileImage: true,
  coverImage: true,
  address: true,
  phoneNumber: true,
  bio: true,
  isBlocked: true,
  isDeleted: true,
  createdAt: true,
  updatedAt: true,
} as const;

const adminRoleFilter: UserRole[] = [UserRole.ADMIN, UserRole.SUPER_ADMIN];

const isAdminRole = (role: UserRole) =>
  role === UserRole.ADMIN || role === UserRole.SUPER_ADMIN;

const softDeleteUserById = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      status: true,
      isDeleted: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user.isDeleted) {
    return user;
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { isDeleted: true },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      status: true,
      isDeleted: true,
      updatedAt: true,
    },
  });

  return updatedUser;
};

const findAdminById = async (adminId: string) => {
  const admin = await prisma.user.findFirst({
    where: {
      id: adminId,
      role: { in: adminRoleFilter },
      isDeleted: false,
    },
    select: adminSelectFields,
  });

  if (!admin) {
    throw new ApiError(httpStatus.NOT_FOUND, "Admin not found");
  }

  return admin;
};

type UpdateAdminPayload = {
  fullName?: string;
  email?: string;
  profileImage?: string;
  coverImage?: string;
  phoneNumber?: string;
  address?: string;
  bio?: string;
  status?: UserStatus;
  role?: UserRole;
  isBlocked?: boolean;
};

const updateAdminById = async (
  adminId: string,
  payload: UpdateAdminPayload
) => {
  const existingAdmin = await prisma.user.findFirst({
    where: {
      id: adminId,
      role: { in: adminRoleFilter },
      isDeleted: false,
    },
  });

  if (!existingAdmin) {
    throw new ApiError(httpStatus.NOT_FOUND, "Admin not found");
  }

  const data: Record<string, unknown> = {};

  if (payload.fullName !== undefined) {
    data.fullName = payload.fullName;
  }

  if (payload.profileImage !== undefined) {
    data.profileImage = payload.profileImage;
  }

  if (payload.coverImage !== undefined) {
    data.coverImage = payload.coverImage;
  }

  if (payload.phoneNumber !== undefined) {
    data.phoneNumber = payload.phoneNumber;
  }

  if (payload.address !== undefined) {
    data.address = payload.address;
  }

  if (payload.bio !== undefined) {
    data.bio = payload.bio;
  }

  if (payload.email !== undefined) {
    if (payload.email !== existingAdmin.email) {
      const duplicatedEmail = await prisma.user.findFirst({
        where: {
          email: payload.email,
          id: { not: adminId },
        },
        select: { id: true },
      });

      if (duplicatedEmail) {
        throw new ApiError(
          httpStatus.CONFLICT,
          "Email is already associated with another account"
        );
      }
    }

    data.email = payload.email;
  }

  if (payload.role !== undefined) {
    if (!isAdminRole(payload.role)) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Admin role must be ADMIN or SUPER_ADMIN"
      );
    }
    data.role = payload.role;
  }

  if (payload.status !== undefined) {
    data.status = payload.status;
  }

  if (payload.isBlocked !== undefined) {
    data.isBlocked = payload.isBlocked;
    if (payload.isBlocked && payload.status === undefined) {
      data.status = UserStatus.BLOCKED;
    }
    if (!payload.isBlocked && payload.status === undefined) {
      data.status =
        existingAdmin.status === UserStatus.BLOCKED
          ? UserStatus.ACTIVE
          : existingAdmin.status;
    }
  }

  if (Object.keys(data).length === 0) {
    return await prisma.user.findUniqueOrThrow({
      where: { id: adminId },
      select: adminSelectFields,
    });
  }

  const updatedAdmin = await prisma.user.update({
    where: { id: adminId },
    data,
    select: adminSelectFields,
  });

  return updatedAdmin;
};

const blockUserById = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      status: true,
      isBlocked: true,
      isDeleted: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user.isDeleted) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User has been deleted");
  }

  if (user.isBlocked && user.status === UserStatus.BLOCKED) {
    return user;
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      isBlocked: true,
      status: UserStatus.BLOCKED,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      status: true,
      isBlocked: true,
      isDeleted: true,
      updatedAt: true,
    },
  });

  return updatedUser;
};

const deleteAdminById = async (adminId: string) => {
  const admin = await prisma.user.findFirst({
    where: {
      id: adminId,
      role: { in: adminRoleFilter },
    },
    select: adminSelectFields,
  });

  if (!admin) {
    throw new ApiError(httpStatus.NOT_FOUND, "Admin not found");
  }

  if (admin.isDeleted) {
    return admin;
  }

  const deletedAdmin = await prisma.user.update({
    where: { id: adminId },
    data: {
      isDeleted: true,
      status: UserStatus.INACTIVE,
      isBlocked: true,
    },
    select: adminSelectFields,
  });

  return deletedAdmin;
};

const getPostAnalysis = async (query: Record<string, unknown> = {}) => {
  const now = new Date();

  const parsedYear = Number(query.year ?? now.getUTCFullYear());
  const parsedMonth = Number(query.month ?? now.getUTCMonth() + 1);

  if (!Number.isInteger(parsedYear) || parsedYear < 1970 || parsedYear > 9999) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Invalid year provided");
  }

  if (!Number.isInteger(parsedMonth) || parsedMonth < 1 || parsedMonth > 12) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Invalid month provided");
  }

  const startDate = new Date(Date.UTC(parsedYear, parsedMonth - 1, 1));
  const endDate = new Date(Date.UTC(parsedYear, parsedMonth, 1));

  const [monthlyPosts, overviewCounts] = await Promise.all([
    prisma.post.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      select: {
        createdAt: true,
      },
    }),
    Promise.all([
      prisma.post.count(),
      prisma.post.count({
        where: {
          isDeleted: false,
          isBlocked: false,
        },
      }),
      prisma.post.count({
        where: {
          isBlocked: true,
        },
      }),
      prisma.post.count({
        where: {
          isDeleted: true,
        },
      }),
      prisma.post.count({
        where: {
          category: PostCategory.NORMAL,
        },
      }),
      prisma.post.count({
        where: {
          category: PostCategory.HIRE,
        },
      }),
    ]),
  ]);

  const [
    totalPosts,
    activePosts,
    blockedPosts,
    deletedPosts,
    normalPosts,
    hirePosts,
  ] = overviewCounts;

  const groupedByDate: Record<string, number> = {};
  for (const post of monthlyPosts) {
    const dateKey = post.createdAt.toISOString().split("T")[0];
    groupedByDate[dateKey] = (groupedByDate[dateKey] || 0) + 1;
  }

  const daysInMonth = new Date(Date.UTC(parsedYear, parsedMonth, 0)).getUTCDate();
  const result: { date: string; count: number }[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dayStr = String(day).padStart(2, "0");
    const monthStr = String(parsedMonth).padStart(2, "0");
    const dateKey = `${parsedYear}-${monthStr}-${dayStr}`;
    result.push({
      date: dateKey,
      count: groupedByDate[dateKey] || 0,
    });
  }

  return {
    overview: {
      totalPosts,
      activePosts,
      blockedPosts,
      deletedPosts,
      normalPosts,
      hirePosts,
    },
    totalPostsByMonth: monthlyPosts.length,
    result,
    filters: {
      year: parsedYear,
      month: parsedMonth,
    },
  };
};


const getUserSummary = async () => {
  const [
    totalUsers,
    activeUsers,
    blockedUsers,
    deletedUsers,
    usersByRole
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({
      where: { isDeleted: false, isBlocked: false, status: "ACTIVE" },
    }),
    prisma.user.count({ where: { isBlocked: true } }),
    prisma.user.count({ where: { isDeleted: true } }),
    prisma.user.groupBy({
      by: ["role"],
      _count: { role: true },
    }),
  ]);

  const usersByRoleMap = usersByRole.map((item) => ({
    role: item.role,
    count: item._count.role,
  }));

  return {
    success: true,
    message: "User summary retrieved successfully",
    data: {
      overview: {
        totalUsers,
        activeUsers,
        blockedUsers,
        deletedUsers,
      },
      usersByRole: usersByRoleMap,
    },
  };
};

export const adminService = {
  softDeleteUserById,
  blockUserById,
  getPostAnalysis,
  getUserSummary,
  findAdminById,
  updateAdminById,
  deleteAdminById,
};

