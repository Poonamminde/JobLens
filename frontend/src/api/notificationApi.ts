import axiosInstance from './axiosInstance';

export interface NotificationItem {
  _id: string;
  userId: string;
  type: 'status_update' | 'new_application' | 'general';
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationResponse {
  success: boolean;
  unreadCount: number;
  count: number;
  data: NotificationItem[];
}

export const fetchNotifications = async (): Promise<{
  notifications: NotificationItem[];
  unreadCount: number;
}> => {
  const { data } = await axiosInstance.get<NotificationResponse>('/notifications');
  return {
    notifications: data.data || [],
    unreadCount: data.unreadCount || 0,
  };
};

export const markNotificationAsRead = async (id: string): Promise<NotificationItem> => {
  const { data } = await axiosInstance.patch<{ success: boolean; data: NotificationItem }>(
    `/notifications/${id}/read`
  );
  return data.data;
};

export const markAllNotificationsAsRead = async (): Promise<void> => {
  await axiosInstance.patch<{ success: boolean; message: string }>('/notifications/read-all');
};
