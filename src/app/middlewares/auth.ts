import { Request, Response, NextFunction } from "express";
import { UserStatus } from "@prisma/client";

import prisma from "../../shared/prisma";
import { verifyAccessToken } from "../../helpars/jwtHelpers";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role?: string;
  };
}

export async function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization header missing or invalid" });
  }

  const token = authHeader.split(" ")[1];
  
  if (!token) {
    return res.status(401).json({ message: "Token is missing" });
  }

  try {
    const payload = verifyAccessToken(token);
    const userId = payload.sub;

    if (!userId) {
      return res.status(401).json({ message: "Token payload missing subject" });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user || user.isDeleted) {
      return res.status(401).json({ message: "User not found" });
    }

    if (user.isBlocked || user.status === UserStatus.BLOCKED) {
      return res.status(403).json({ message: "Account is blocked" });
    }

    if (user.status !== UserStatus.ACTIVE) {
      return res.status(401).json({ message: "User is inactive" });
    }

    req.user = { id: user.id, email: user.email, role: user.role };
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

export function authorizeRoles(...allowedRoles: string[]) {
  return function (req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const userRole = req.user?.role;

    if (!userRole) {
      return res.status(403).json({ message: "User role missing" });
    }

    const isAllowed = allowedRoles.includes(userRole);
    if (!isAllowed) {
      return res.status(403).json({ message: "Forbidden: insufficient role" });
    }

    return next();
  };
}

export function authorizeSelfOrRoles(...allowedRoles: string[]) {
  return function (req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const authUser = req.user;
    if (!authUser) {
      return res.status(401).json({ message: "Unauthenticated" });
    }

    const targetUserId = req.params.id;
    if (targetUserId && targetUserId === authUser.id) {
      return next();
    }

    const userRole = authUser.role;
    if (userRole && allowedRoles.includes(userRole)) {
      return next();
    }

    return res.status(403).json({ message: "Forbidden: owner or privileged role required" });
  };
}