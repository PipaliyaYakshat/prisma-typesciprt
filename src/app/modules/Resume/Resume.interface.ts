export interface RequesterContext {
  id: string;
  role?: string;
}

export interface CreateResumeData {
  pdf: string;
}

export interface UpdateResumeData {
  pdf?: string;
}