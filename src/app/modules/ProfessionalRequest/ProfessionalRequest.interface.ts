export interface CreateProfessionalRequestData {
  shopId: string;
}

export interface RequesterContext {
  id: string;
  role?: string;
}

export interface UpdateStatusData {
  status: 'ACCEPTED' | 'DECLINED';
}

export interface FilterOptions {
  professionalId?: string;
  organizationId?: string;
  status?: 'PENDING' | 'ACCEPTED' | 'DECLINED';
}


