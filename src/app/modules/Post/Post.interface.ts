export interface RequesterContext {
  id: string;
  role?: string;
}

export type PostCategory = 'NORMAL' | 'HIRE';

export interface CreatePostData {
  text?: string;
  position?: string;
  category?: PostCategory;
  photos?: string[];
  videos?: string[];
}

export interface UpdatePostData extends CreatePostData {
  isBlocked?: boolean;
}