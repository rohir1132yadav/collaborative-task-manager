import { apiClient } from "./client";

export type Notification = {
  id: string;
  message: string;
  taskId?: string;
  read: boolean;
  createdAt: string;
};

export const fetchNotifications = async () => {
  const res = await apiClient.get<Notification[]>("/notifications");
  return res.data;
};

export const markNotificationRead = async (id: string) => {
  const res = await apiClient.post<Notification>(`/notifications/${id}/read`);
  return res.data;
};

