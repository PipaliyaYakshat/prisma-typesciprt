import express from "express";
import { authenticate, authorizeRoles } from "../../middlewares/auth";
import validateRequest from "../../middlewares/validateRequest";
import { SubscriptionPlanController } from "./SubscriptionPlan.controller";
import { SubscriptionPlanValidation } from "./SubscriptionPlan.validation";
import { UserRole } from "@prisma/client";


const router = express.Router();

router.post(
  "/",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  validateRequest(SubscriptionPlanValidation.createSchema),
  SubscriptionPlanController.createSubscriptionPlan
);

router.post(
  "/buy-subscription-plan",
  authenticate,
  validateRequest(SubscriptionPlanValidation.buySchema),
  SubscriptionPlanController.buySubscription
);

router.get("/", authenticate, authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN), SubscriptionPlanController.getSubscriptionPlanList);

router.get(
  "/baseUser",
  authenticate,
  SubscriptionPlanController.getSubscriptionsBaseUser
);

router.get("/:id", authenticate, SubscriptionPlanController.getSubscriptionPlanById);

router.put(
  "/:id",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  validateRequest(SubscriptionPlanValidation.updateSchema),
  SubscriptionPlanController.updateSubscriptionPlan
);

router.delete(
  "/:id",
  authenticate,
  authorizeRoles(UserRole.ADMIN, UserRole.SUPER_ADMIN),
  SubscriptionPlanController.deleteSubscriptionPlan
);

export const subscriptionPlanRoutes = router;