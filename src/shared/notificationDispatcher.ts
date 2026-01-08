import { NotificationType } from "@prisma/client";
import { notificationService } from "../app/modules/Notification/Notification.service";

export interface NotifyUserPayload {
  title: string;
  body: string;
  receiverId: string;
  senderId: string;
  type?: NotificationType;
}

export interface NotifyUsersPayload {
  title: string;
  body: string;
  receiverIds: string[];
  senderId: string;
  type?: NotificationType;
}

export const notifyUser = async (payload: NotifyUserPayload) => {
  try {
    await notificationService.sendSingleNotification({
      title: payload.title,
      body: payload.body,
      receiverId: payload.receiverId,
      senderId: payload.senderId,
      type: payload.type,
    });
  } catch (error) {
    console.error("notifyUser error:", error);
  }
};

export const notifyUsers = async (payload: NotifyUsersPayload) => {
  if (!Array.isArray(payload.receiverIds) || payload.receiverIds.length === 0) {
    return;
  }
  try {
    await notificationService.sendMultipleNotifications({
      title: payload.title,
      body: payload.body,
      friendsIds: payload.receiverIds,
      senderId: payload.senderId,
      type: payload.type,
    });
  } catch (error) {
    console.error("notifyUsers error:", error);
  }
};


