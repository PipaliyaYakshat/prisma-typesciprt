export interface RequesterContext {
  id: string;
  role?: string;
}

export interface CreateReportPostData {
  postId: string;
  reason: string;
}

export interface UpdateReportPostData {
  reason?: string;
}

