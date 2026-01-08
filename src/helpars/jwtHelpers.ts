import jwt, { type Secret, type SignOptions } from "jsonwebtoken";

type JwtPayload = {
  sub: string;
  email: string;
  role?: string;
};

const JWT_SECRET: Secret = process.env.JWT_SECRET || "YP";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "30d";

export function generateToken(payload: JwtPayload): string {
  const signOptions: SignOptions = { expiresIn: JWT_EXPIRES_IN as SignOptions['expiresIn'] };
  const data = { sub: payload.sub, email: payload.email, role: payload.role } as Record<string, unknown>;
  return jwt.sign(data, JWT_SECRET, signOptions);
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}


export const jwtHelpers = {
  generateToken,
  verifyAccessToken
}