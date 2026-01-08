export interface RequesterContext {
  id: string;
  role?: string;
}

export interface SendFollowRequestData {
  followingId: string;
}

export interface AcceptRejectRequestData {
  followerId: string;
}

