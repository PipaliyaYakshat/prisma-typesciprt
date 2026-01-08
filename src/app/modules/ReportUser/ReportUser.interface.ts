export interface RequesterContext {
  id: string;
  role?: string;
}

export interface CreateReportUserData {
  reportedId: string;
  reason: string;
}

export interface UpdateReportUserData {
  reason?: string;
}

