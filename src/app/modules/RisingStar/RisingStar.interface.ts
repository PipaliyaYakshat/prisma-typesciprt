export interface RequesterContext {
  id: string;
  role?: string;
}

export interface CreateRisingStarData {
  studentId: string;
  schoolId: string;
}

export interface UpdateRisingStarData {
  studentId?: string;
  schoolId?: string;
}

