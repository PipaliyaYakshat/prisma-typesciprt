export interface RequesterContext {
  id: string;
  role?: string;
}

export interface CreateCommentData {
  text: string;
  postId: string;
}

export interface UpdateCommentData {
  text?: string;
}

