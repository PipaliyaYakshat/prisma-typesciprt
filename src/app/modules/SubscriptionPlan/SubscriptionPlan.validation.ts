import { z } from "zod";
import { UserRole } from "@prisma/client";

const intervalEnum = z.enum(["day", "week", "month", "year"]);

const baseSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.nativeEnum(UserRole),
  interval: intervalEnum,
  intervalCount: z
    .number()
    .int()
    .positive(),
  feature: z.record(z.string(), z.any()).optional(),
  price: z.number().nonnegative(),
  trialDays: z.number().int().nonnegative().optional(),
  studentLimit: z.number().int().positive().optional(),
});

const createSchema = baseSchema.strict();

const updateSchema = baseSchema.partial().strict();

const buySchema = z
  .object({
    subscriptionId: z.string().min(1, "subscriptionId is required"),
    paymentMethodId: z.string().min(1, "paymentMethodId is required"),
  })
  .strict();

export const SubscriptionPlanValidation = {
  createSchema,
  updateSchema,
  buySchema,
};

export type BuySubscriptionInput = z.infer<typeof buySchema>;