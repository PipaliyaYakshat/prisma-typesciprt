export type LoginPayload = {
  email: string;
  password: string;
  fcmToken?: string; 
};

export type ChangePasswordPayload = {
  oldPassword: string;
  newPassword: string;
};

export type ResetPasswordPayload = {
  email: string;
  newPassword: string;
};

export type VerifyOtpPayload = {
  email: string;
  otp: string;
};
