import httpStatus from "http-status";
import prisma from "../../../shared/prisma";
import { Prisma, SubscriptionPlan, UserRole } from "@prisma/client";
import Stripe from "stripe";
import ApiError from "../../../errors/ApiErrors";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: undefined,
});

type CreateSubscriptionPlanInput = Omit<
  SubscriptionPlan,
  "id" | "createdAt" | "updatedAt" | "stripePriceId" | "userSubscription"
>;

type UpdateSubscriptionPlanInput = Prisma.SubscriptionPlanUpdateInput;

const createIntoDb = async (
  data: CreateSubscriptionPlanInput
): Promise<SubscriptionPlan> => {
  const { name, category, interval, intervalCount, feature, price, trialDays, studentLimit } =
    data;
  // 1. Create Stripe Product
  const product = await stripe.products.create({
    name,
    metadata: { category },
  });

  const normalizedCategory =
    typeof category === "string"
      ? (category.toUpperCase() as keyof typeof UserRole)
      : category;
  // 2. Create Stripe Price
  const stripePrice = await stripe.prices.create({
    product: product.id,
    unit_amount: Math.round(price * 100), // Stripe needs amount in cents
    currency: "usd",
    recurring: {
      interval: interval as "day" | "week" | "month" | "year",
      interval_count: intervalCount,
      trial_period_days: trialDays || 0, // Optional trial days
    },
  });

  try {
    const subscriptionPlan = await prisma.subscriptionPlan.create({
      data: {
        name,
        category: normalizedCategory,
        interval,
        intervalCount,
        feature: feature ?? {},
        price,
        stripePriceId: stripePrice.id,
        trialDays,
        studentLimit,
      },
    });

    return subscriptionPlan;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Failed to create subscription plan: ${error.message}`
      );
    }
    throw error;
  }
};

const getListFromDb = async (): Promise<SubscriptionPlan[]> => {
  return prisma.subscriptionPlan.findMany();
};

const getByIdFromDb = async (id: string): Promise<SubscriptionPlan> => {
  const result = await prisma.subscriptionPlan.findUnique({ where: { id } });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "Subscription plan not found");
  }
  return result;
};

const updateIntoDb = async (
  id: string,
  data: UpdateSubscriptionPlanInput
): Promise<SubscriptionPlan> => {
  try {
    const updated = await prisma.subscriptionPlan.update({
      where: { id },
      data,
    });
    return updated;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new ApiError(httpStatus.NOT_FOUND, "Subscription plan not found");
      }
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Failed to update subscription plan: ${error.message}`
      );
    }
    throw error;
  }
};

const deleteItemFromDb = async (id: string): Promise<SubscriptionPlan> => {
  try {
    const deletedItem = await prisma.subscriptionPlan.delete({
      where: { id },
    });
    return deletedItem;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        throw new ApiError(httpStatus.NOT_FOUND, "Subscription plan not found");
      }
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Failed to delete subscription plan: ${error.message}`
      );
    }
    throw error;
  }
};

const getSubscriptionsBaseUser = async (
  id: string
): Promise<SubscriptionPlan | null> => {
  console.log("getSubscriptionsBaseUser called with id:", id);
  const isUserExist = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      role: true,
    },
  });
  if (!isUserExist) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  if (isUserExist.role === UserRole.PROFESSIONAL) {
    const subscriptionPlans = await prisma.subscriptionPlan.findFirst({
      where: {
        category: UserRole.PROFESSIONAL,
      },
    });
    return subscriptionPlans;
  } else if (isUserExist.role === UserRole.SHOP) {
    const subscriptionPlans = await prisma.subscriptionPlan.findFirst({
      where: {
        category: UserRole.SHOP,
      },
    });
    return subscriptionPlans;
  } else if (isUserExist.role === UserRole.SCHOOL) {
    const studentCount = await prisma.person.count({ where: { userId: id } });
    const subscriptionPlans = await prisma.subscriptionPlan.findFirst({
      where: {
        category: UserRole.SCHOOL,
        studentLimit: {
          gte: studentCount,
        },
      },
    });
    return subscriptionPlans;
  } else if (isUserExist.role === UserRole.STUDENT) {
    const subscriptionPlans = await prisma.subscriptionPlan.findFirst({
      where: {
        category: UserRole.STUDENT,
      },
    });
    return subscriptionPlans;
  } else {
    throw new ApiError(httpStatus.NOT_FOUND, "User role not found");
  }
};


const buySubscription = async (
  userId: string,
  payload: { subscriptionId: string; paymentMethodId: string }
): Promise<Prisma.UserSubscriptionGetPayload<{}>> => {
  console.log("🧾 Buying Subscription for:", userId, payload);

  const { subscriptionId, paymentMethodId } = payload;

  // Step 1: Fetch user
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      customerId: true,
      email: true,
      fullName: true,
      role: true,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  // Step 2: Ensure Stripe customer exists
  let customerId = user.customerId;

  const isSubscription = await prisma.subscriptionPlan.findFirst({
    where: { id: subscriptionId },
  });
  if (!isSubscription) {
    throw new ApiError(httpStatus.NOT_FOUND, "Subscription plan not found");
  }
  if (!customerId) {
    const stripeCustomer = await stripe.customers.create({
      email: user.email || undefined,
      name: user.fullName || undefined,
      metadata: {
        userId: user.id,
        role: user.role,
      },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { customerId: stripeCustomer.id },
    });

    customerId = stripeCustomer.id;
  }

  // Step 3: Attach payment method
  await stripe.paymentMethods.attach(paymentMethodId, {
    customer: customerId,
  });

  // Step 4: Set default payment method for invoices
  await stripe.customers.update(customerId, {
    invoice_settings: {
      default_payment_method: paymentMethodId,
    },
  });

  // Step 5: Get the subscription plan
  const subscriptionPlan = await prisma.subscriptionPlan.findUnique({
    where: { id: subscriptionId },
  });

  if (!subscriptionPlan) {
    throw new ApiError(httpStatus.NOT_FOUND, "Subscription plan not found");
  }

  // Step 6: Create subscription
  const stripeSubscription = await stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: subscriptionPlan.stripePriceId }],
    trial_period_days: subscriptionPlan.trialDays ?? undefined,
    metadata: {
      userId: user.id,
      planId: subscriptionPlan.id,
      role: user.role,
    },
  });

  // update user
  await prisma.user.update({
    where: { id: user.id },
    data: {
      subscriptionPlanId: subscriptionPlan.id,
      stripeSubscriptionId: stripeSubscription.id,
      isPayment: true,
    },
  });

  // These timestamps are guaranteed by Stripe when a subscription is created
  // These timestamps may not be present in this project's Stripe typings, so fall back to "now"
  const startDateUnix =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (stripeSubscription as any).start_date ?? Math.floor(Date.now() / 1000);
  const currentPeriodEndUnix =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (stripeSubscription as any).current_period_end ??
    Math.floor(Date.now() / 1000);

  const latestInvoiceId =
    typeof stripeSubscription.latest_invoice === "string"
      ? stripeSubscription.latest_invoice
      : stripeSubscription.latest_invoice?.id ?? "";

  const invoiceUrl = latestInvoiceId
    ? `https://dashboard.stripe.com/invoices/${latestInvoiceId}`
    : "";

  return prisma.userSubscription.create({
    data: {
      userId: user.id,
      stripeSubscriptionId: stripeSubscription.id,
      subscriptionPlanId: subscriptionPlan.id,
      status: stripeSubscription.status,
      amount: subscriptionPlan.price,
      invoiceId: latestInvoiceId,
      invoiceUrl,
      startDate: new Date(startDateUnix * 1000),
      endDate: new Date(currentPeriodEndUnix * 1000),
    },
  });
};



export const subscriptionPlanService = {
  createIntoDb,
  getListFromDb,
  getByIdFromDb,
  updateIntoDb,
  deleteItemFromDb,
  getSubscriptionsBaseUser,
  buySubscription,
};
