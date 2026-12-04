import { api } from "./client";
import { ENDPOINTS } from "./endpoints";

export const notificationApi = {
  // Get all notifications
  getNotifications: () =>
    api.get(ENDPOINTS.NOTIFICATION_FLOW_MANAGEMENT.GET_NOTIFICATIONS),

  // Get notification by ID
  getNotificationById: (id: number) =>
    api.get(ENDPOINTS.NOTIFICATION_FLOW_MANAGEMENT.GET_NOTIFICATION_BY_ID(id)),

  // Mark as read
  markAsRead: (id: number) =>
    api.patch(ENDPOINTS.NOTIFICATION_FLOW_MANAGEMENT.MARK_AS_READ(id)),

  // Delete notification
  deleteNotification: (id: number) =>
    api.delete(ENDPOINTS.NOTIFICATION_FLOW_MANAGEMENT.DELETE_NOTIFICATION(id)),

  // Update FCM token
  updateFcmToken: (payload: { fcm_token: string }) =>
    api.put(ENDPOINTS.NOTIFICATION_FLOW_MANAGEMENT.UPDATE_FCM_TOKEN, payload),

  // Send Firebase notification
  sendFirebaseNotification: (payload: any) =>
    api.post(
      ENDPOINTS.NOTIFICATION_FLOW_MANAGEMENT.SEND_FIREBASE_NOTIFICATION,
      payload,
    ),
  deleteToken: () =>
    api.delete(ENDPOINTS.NOTIFICATION_FLOW_MANAGEMENT.DELETE_FCM_TOKEN),
  updateFcmTokenBranch: (payload: {
    fcm_token: string;
    device_id: string;
    branch_id: number;
  }) =>
    api.put(
      ENDPOINTS.NOTIFICATION_FLOW_MANAGEMENT.UPDATE_FCM_TOKEN_BRANCH,
      payload,
    ),
};
