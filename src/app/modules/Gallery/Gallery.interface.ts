export interface RequesterContext {
  id: string;
  role?: string;
}

export interface CreateGalleryData {
  image: string;
}

export interface UpdateGalleryData {
  image?: string;
}

