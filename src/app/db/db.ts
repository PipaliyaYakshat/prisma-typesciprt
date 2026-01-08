import { UserRole } from "@prisma/client";
import prisma from "../../shared/prisma";
import * as bcrypt from "bcrypt";
import config from "../../config";
export const initiateSuperAdmin = async () => {
  try {
    const hashedPassword = await bcrypt.hash(
      "123456789",
      Number(config.bcrypt_salt_rounds)
    );

    const payload: any = {
      fullName: "Super",
      email: "admin@gmail.com",
      password: hashedPassword,
      role: UserRole.ADMIN,
    };

    const isExistUser = await prisma.user.findUnique({
      where: {
        email: payload.email,
      },
    });

    if (isExistUser) {
      return;
    }

    const created = await prisma.user.create({
      data: payload,
    });

    console.log("initiateSuperAdmin: created super admin:", created.email);
  } catch (error) {
    console.error("initiateSuperAdmin: error creating super admin:", error);
    throw error;
  }
};
