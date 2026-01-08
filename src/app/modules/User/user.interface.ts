import { UserRole } from "@prisma/client";

export interface CreateUserData {
  fullName: string;
  email: string;
  password: string;
  role?: UserRole;
  fcmToken?: string; 
}

export interface GetUsersParams {
  page?: number;
  limit?: number;
}

export interface PaginationResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface UpdateProfileData {
  profileImage?: string;
  coverImage?: string;
  fullName?: string;
  studentSelectLevel?: string;
  professionSelectRole?: string;
  address?: string;
  phoneNumber?: string;
  bio?: string;
}

export interface UpdateOrganizationData {
  fullName?: string;
  profileImage?: string;
  coverImage?: string;
  bio?: string;
  address?: string;
  website?: string;
  phoneNumber?: string;
}

export interface GetAllStudentBySchoolParams {
  schoolId?: string;
  page?: number;
  limit?: number;
}

export interface Requester {
  id: string;
  role?: string;
}


