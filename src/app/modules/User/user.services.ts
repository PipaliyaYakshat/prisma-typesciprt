import prisma from "../../../shared/prisma";
import bcrypt from "bcrypt";
import { jwtHelpers } from "../../../helpars/jwtHelpers";
import config from "../../../config/index";
import ApiError from "../../../errors/ApiErrors";
import httpStatus from "http-status";
import zipcodes from "zipcodes";
import { UserRole, Prisma, Progress } from "@prisma/client";
import {
  CreateUserData,
  GetUsersParams,
  PaginationResult,
  UpdateProfileData,
  UpdateOrganizationData,
  GetAllStudentBySchoolParams,
  Requester,
} from "./user.interface";

const createUser = async (data: CreateUserData) => {
  const { fullName, email, password, role, fcmToken } = data;

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new ApiError(
      httpStatus.CONFLICT,
      `User with email ${email} already exists`
    );
  }
  const hashedPassword = await bcrypt.hash(
    password,
    Number(config.bcrypt_salt_rounds) || 10
  );

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      password: hashedPassword,
      role: role ?? UserRole.USER,
      fcmToken: fcmToken || "",
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      status: true,
      fcmToken: true, 
      createdAt: true,
      updatedAt: true,
    },
  });

  const token = jwtHelpers.generateToken({
    sub: user.id,
    email: user.email,
    role: user.role || undefined,
  });

  return {
    user,
    token,
  };
};


const getUsers = async (
  params: GetUsersParams
): Promise<PaginationResult<any>> => {
  const page = params.page ? Number(params.page) : 1;
  const limit = params.limit ? Number(params.limit) : 10;
  const skip = (page - 1) * limit;

  const total = await prisma.user.count({
    where: { isDeleted: false },
  });

  const users = await prisma.user.findMany({
    where: { isDeleted: false },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      status: true,
      isBlocked: true,
      isViewed: true,
      createdAt: true,
      updatedAt: true,
    },
    skip,
    take: limit,
    orderBy: { createdAt: "desc" },
  });

  return {
    data: users,
    meta: { page, limit, total },
  };
};

const setRole = async (userId: string, role: string) => {
  const validRoles: UserRole[] = [
    UserRole.ADMIN,
    UserRole.SUPER_ADMIN,
    UserRole.GUEST,
    UserRole.SCHOOL,
    UserRole.SHOP,
    UserRole.STUDENT,
    UserRole.PROFESSIONAL,
    UserRole.USER,
  ];

  if (!Object.values(UserRole).includes(role as UserRole)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Invalid role. Must be one of: ${Object.values(UserRole).join(", ")}`
    );
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  if (user.isDeleted)
    throw new ApiError(httpStatus.BAD_REQUEST, "User is deleted");

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { role: role as UserRole },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      status: true,
      updatedAt: true,
    },
  });

  return updatedUser;
};

const ZipCodeToLatLong = async (zipCode: string) => {
  try {
    const result = zipcodes.lookup(zipCode);
    if (!result)
      throw new ApiError(httpStatus.NOT_FOUND, "Zip code not found");
    return {
      latitude: result.latitude,
      longitude: result.longitude,
      city: result.city,
      state: result.state,
    };
  } catch (error) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Invalid zip code");
  }
};

const getLatLong = async (postCode: string) => {
  try {
    const response = await fetch(`https://api.postcodes.io/postcodes/${postCode}`);
    if (!response.ok)
      throw new ApiError(httpStatus.BAD_REQUEST, "Invalid postcode");

    const data = await response.json();
    if (!data.result)
      throw new ApiError(httpStatus.NOT_FOUND, "Postcode not found");

    return {
      latitude: data.result.latitude,
      longitude: data.result.longitude,
    };
  } catch (error) {
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Error fetching postcode data"
    );
  }
};

const toggleVisibility = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found");

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { isViewed: !user.isViewed },
    select: {
      id: true,
      isViewed: true,
    },
  });

  return updatedUser;
};

const updateProfile = async (userId: string, data: UpdateProfileData) => {
  // Check if user exists
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  if (user.isDeleted)
    throw new ApiError(httpStatus.BAD_REQUEST, "User is deleted");

  const updateData: any = {};

  if (data.profileImage !== undefined) {
    updateData.profileImage = data.profileImage;
  }
  if (data.coverImage !== undefined) {
    updateData.coverImage = data.coverImage;
  }
  if (data.fullName !== undefined) {
    updateData.fullName = data.fullName;
  }
  if (data.studentSelectLevel !== undefined) {
    updateData.studentSelectLevel = data.studentSelectLevel;
  }
  if (data.professionSelectRole !== undefined) {
    updateData.professionSelectRole = data.professionSelectRole;
  }
  if (data.address !== undefined) {
    updateData.address = data.address;
  }
  if (data.phoneNumber !== undefined) {
    updateData.phoneNumber = data.phoneNumber;
  }
  if (data.bio !== undefined) {
    updateData.bio = data.bio;
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: updateData,
  }) as any;

  return {
    id: updatedUser.id,
    fullName: updatedUser.fullName,
    email: updatedUser.email,
    profileImage: updatedUser.profileImage,
    coverImage: updatedUser.coverImage,
    address: updatedUser.address,
    phoneNumber: updatedUser.phoneNumber,
    bio: updatedUser.bio,
    studentSelectLevel: updatedUser.studentSelectLevel,
    professionSelectRole: updatedUser.professionSelectRole,
    role: updatedUser.role,
    status: updatedUser.status,
    isCompleteProfile: updatedUser.isCompleteProfile,
    updatedAt: updatedUser.updatedAt,
  };
};

const updateOrganization = async (userId: string, data: UpdateOrganizationData) => {
 
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { organization: true },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (user.isDeleted) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User is deleted");
  }

  if (user.role !== UserRole.SCHOOL && user.role !== UserRole.SHOP) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "Only SCHOOL and SHOP roles can update organization"
    );
  }

  const userUpdateData: any = {};
  if (data.fullName !== undefined) {
    userUpdateData.fullName = data.fullName;
  }
  if (data.profileImage !== undefined) {
    userUpdateData.profileImage = data.profileImage;
  }
  if (data.coverImage !== undefined) {
    userUpdateData.coverImage = data.coverImage;
  }
  if (data.address !== undefined) {
    userUpdateData.address = data.address;
  }
  if (data.phoneNumber !== undefined) {
    userUpdateData.phoneNumber = data.phoneNumber;
  }
  if (data.bio !== undefined) {
    userUpdateData.bio = data.bio;
  }

  const organizationUpdateData: any = {};
  if (data.bio !== undefined) {
    organizationUpdateData.description = data.bio;
  }
  if (data.address !== undefined) {
    organizationUpdateData.location = data.address;
  }
  if (data.website !== undefined) {
    organizationUpdateData.website = data.website;
  }
  if (data.phoneNumber !== undefined) {
    organizationUpdateData.phoneNumber = data.phoneNumber;
  }

  if (Object.keys(userUpdateData).length > 0) {
    await prisma.user.update({
      where: { id: userId },
      data: userUpdateData,
    });
  }

  let organization;
  
  if (user.organization) {
    if (Object.keys(organizationUpdateData).length > 0) {
      organization = await prisma.organization.update({
        where: { userId },
        data: organizationUpdateData,
      });
    } else {
      organization = user.organization;
    }
  } else {
    organization = await prisma.organization.create({
      data: {
        userId,
        description: organizationUpdateData.description || "",
        location: organizationUpdateData.location || "",
        website: organizationUpdateData.website || "",
        phoneNumber: organizationUpdateData.phoneNumber || "",
      },
    });
  }

  const updatedUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      profileImage: true,
      coverImage: true,
      address: true,
      phoneNumber: true,
      bio: true,
      role: true,
      status: true,
    },
  });

  return {
    user: updatedUser,
    organization: {
      id: organization.id,
      bio: organization.description,
      address: organization.location,
      website: organization.website,
      phoneNumber: organization.phoneNumber,
      createdAt: organization.createdAt,
      updatedAt: organization.updatedAt,
    },
  };
};

const getAllShop = async (params?: GetUsersParams) => {
  const page = params?.page ? Number(params.page) : 1;
  const limit = params?.limit ? Number(params.limit) : 10;
  const skip = (page - 1) * limit;

  const total = await prisma.user.count({
    where: {
      role: UserRole.SHOP,
      isDeleted: false,
    },
  });

  const shops = await prisma.user.findMany({
    where: {
      role: UserRole.SHOP,
      isDeleted: false,
    },
    include: {
      organization: true,
    },
    skip,
    take: limit,
    orderBy: { createdAt: "desc" },
  });

  return {
    data: shops,
    meta: { page, limit, total },
  };
};

const getAllSchool = async (params?: GetUsersParams) => {
  const page = params?.page ? Number(params.page) : 1;
  const limit = params?.limit ? Number(params.limit) : 10;
  const skip = (page - 1) * limit;

  const total = await prisma.user.count({
    where: {
      role: UserRole.SCHOOL,
      isDeleted: false,
    },
  });

  const schools = await prisma.user.findMany({
    where: {
      role: UserRole.SCHOOL,
      isDeleted: false,
    },
    include: {
      organization: true,
    },
    skip,
    take: limit,
    orderBy: { createdAt: "desc" },
  });

  return {
    data: schools,
    meta: { page, limit, total },
  };
};

const getAllOrganization = async (params?: GetUsersParams) => {
  const page = params?.page ? Number(params.page) : 1;
  const limit = params?.limit ? Number(params.limit) : 10;
  const skip = (page - 1) * limit;

  const total = await prisma.organization.count();

  const organizations = await prisma.organization.findMany({
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
          coverImage: true,
          role: true,
          status: true,
        },
      },
    },
    skip,
    take: limit,
    orderBy: { createdAt: "desc" },
  });

  return {
    data: organizations,
    meta: { page, limit, total },
  };
};

const getStudentCountBasedOnProgress = async (requester?: Requester) => {
  let where: any = {};

  if (requester?.role === UserRole.SCHOOL) {
    const org = await prisma.organization.findUnique({
      where: { userId: requester.id },
    });
    if (!org) {
      return {
        PROFESSIONAL: 0,
        LICENSED: 0,
        ENROLLED: 0,
      };
    }
    where = { organizationId: org.id };
  } else if (
    requester?.role &&
    requester.role !== UserRole.ADMIN &&
    requester.role !== UserRole.SUPER_ADMIN
  ) {
    throw new ApiError(httpStatus.FORBIDDEN, "Forbidden: insufficient role");
  }

  const counts = await prisma.person.groupBy({
    by: ["progress"],
    where,
    _count: {
      id: true,
    },
  });

  const result: Record<Progress, number> = {
    PROFESSIONAL: 0,
    LICENSED: 0,
    ENROLLED: 0,
  };

  counts.forEach((item) => {
    result[item.progress] = item._count.id;
  });

  return result;
};

const getAllStudentBySchool = async (
  params?: GetAllStudentBySchoolParams,
  requester?: Requester
) => {
  const page = params?.page ? Number(params.page) : 1;
  const limit = params?.limit ? Number(params.limit) : 10;
  const skip = (page - 1) * limit;

  let effectiveSchoolId: string | undefined = params?.schoolId;
  if (requester?.role === UserRole.SCHOOL) {
    effectiveSchoolId = requester.id;
  } else if (
    requester?.role &&
    requester.role !== UserRole.ADMIN &&
    requester.role !== UserRole.SUPER_ADMIN
  ) {
    throw new ApiError(httpStatus.FORBIDDEN, "Forbidden: insufficient role");
  }

  if (effectiveSchoolId) {
    const schoolOrganization = await prisma.organization.findUnique({
      where: { userId: effectiveSchoolId },
    });

    if (!schoolOrganization) {
      throw new ApiError(httpStatus.NOT_FOUND, "School organization not found");
    }

    const where = {
      organizationId: schoolOrganization.id,
    };

    const total = await prisma.person.count({ where });

    const students = await prisma.person.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            profileImage: true,
            coverImage: true,
            phoneNumber: true,
            bio: true,
            studentSelectLevel: true,
          },
        },
        organization: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                email: true,
                profileImage: true,
              },
            },
          },
        },
      },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    return {
      data: students,
      meta: { page, limit, total },
    };
  }

  const total = await prisma.person.count({
    where: {
      organizationId: { not: null },
    },
  });

  const students = await prisma.person.findMany({
    where: {
      organizationId: { not: null },
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
          coverImage: true,
          phoneNumber: true,
          bio: true,
          studentSelectLevel: true,
        },
      },
      organization: {
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              profileImage: true,
            },
          },
        },
      },
    },
    skip,
    take: limit,
    orderBy: { createdAt: "desc" },
  });

  return {
    data: students,
    meta: { page, limit, total },
  };
};

const getAllUserBaseOrganizations = async (params?: GetUsersParams) => {
  const page = params?.page ? Number(params.page) : 1;
  const limit = params?.limit ? Number(params.limit) : 10;
  const skip = (page - 1) * limit;

  const total = await prisma.person.count({
    where: {
      organizationId: { not: null },
    },
  });

  const users = await prisma.person.findMany({
    where: {
      organizationId: { not: null },
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          profileImage: true,
          coverImage: true,
          phoneNumber: true,
          bio: true,
          studentSelectLevel: true,
          professionSelectRole: true,
          role: true,
          status: true,
        },
      },
      organization: {
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              profileImage: true,
              role: true,
            },
          },
        },
      },
    },
    skip,
    take: limit,
    orderBy: { createdAt: "desc" },
  });

  return {
    data: users,
    meta: { page, limit, total },
  };
};

export const userService = {
  createUser,
  getUsers,
  setRole,
  ZipCodeToLatLong,
  getLatLong,
  toggleVisibility,
  updateProfile,
  updateOrganization,
  getAllShop,
  getAllSchool,
  getAllOrganization,
  getStudentCountBasedOnProgress,
  getAllStudentBySchool,
  getAllUserBaseOrganizations,
};
