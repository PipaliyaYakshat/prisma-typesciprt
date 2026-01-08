export interface CreateStudentRequestData {
  schoolId: string;
  level: string;
}

export interface RequesterContext {
  id: string;
  role?: string;
}

export interface UpdateStudentRequestData {
  level: string;
}

export interface UpdateStatusData {
  status: 'APPROVED' | 'DENIED';
  progress: 'PROFESSIONAL' | 'LICENSED' | 'ENROLLED';
}

export interface FilterOptions {
  studentId?: string;
  schoolId?: string;
  status?: 'PENDING' | 'APPROVED' | 'DENIED';
}