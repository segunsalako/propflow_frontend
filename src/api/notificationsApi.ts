// Notifications API Client
// src/api/notificationsApi.ts

import { apiClient } from './client';

export interface Notification {
  id: string;
  type: NotificationType;
  category: NotificationCategory;
  title: string;
  message: string;
  read: boolean;
  read_at?: string;
  action_url?: string;
  action_label?: string;
  data?: Record<string, any>;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  created_at: string;
  expires_at?: string;
}

export type NotificationType = 
  | 'payment_received'
  | 'payment_failed'
  | 'payment_due'
  | 'rent_overdue'
  | 'late_fee_applied'
  | 'work_order_created'
  | 'work_order_assigned'
  | 'work_order_updated'
  | 'work_order_completed'
  | 'lease_expiring'
  | 'lease_renewed'
  | 'lease_signed'
  | 'lead_new'
  | 'lead_converted'
  | 'tour_scheduled'
  | 'tour_reminder'
  | 'application_received'
  | 'application_approved'
  | 'application_denied'
  | 'move_in_scheduled'
  | 'move_out_notice'
  | 'inspection_scheduled'
  | 'inspection_completed'
  | 'document_uploaded'
  | 'document_signed'
  | 'message_received'
  | 'announcement'
  | 'system_alert'
  | 'compliance_alert'
  | 'vendor_invoice'
  | 'owner_distribution';

export type NotificationCategory = 
  | 'payments'
  | 'maintenance'
  | 'leasing'
  | 'communications'
  | 'documents'
  | 'compliance'
  | 'system';

export interface NotificationPreferences {
  email: Record<NotificationType, boolean>;
  sms: Record<NotificationType, boolean>;
  push: Record<NotificationType, boolean>;
  in_app: Record<NotificationType, boolean>;
  digest_frequency: 'none' | 'daily' | 'weekly';
  quiet_hours?: {
    enabled: boolean;
    start: string;
    end: string;
    timezone: string;
  };
}

export interface NotificationTemplate {
  id: string;
  type: NotificationType;
  channel: 'email' | 'sms' | 'push' | 'in_app';
  subject?: string;
  body: string;
  variables: string[];
  is_active: boolean;
}

class NotificationsApi {
  // ============ NOTIFICATIONS ============

  async getNotifications(params?: {
    unread_only?: boolean;
    category?: NotificationCategory;
    limit?: number;
    offset?: number;
  }): Promise<{
    notifications: Notification[];
    total: number;
    unread_count: number;
  }> {
    return apiClient.get('/notifications', { params });
  }

  async getNotification(id: string): Promise<Notification> {
    return apiClient.get(`/notifications/${id}`);
  }

  async markAsRead(id: string): Promise<void> {
    return apiClient.post(`/notifications/${id}/read`);
  }

  async markAllAsRead(): Promise<{ marked: number }> {
    return apiClient.post('/notifications/read-all');
  }

  async markMultipleAsRead(ids: string[]): Promise<{ marked: number }> {
    return apiClient.post('/notifications/read-multiple', { ids });
  }

  async deleteNotification(id: string): Promise<void> {
    return apiClient.delete(`/notifications/${id}`);
  }

  async deleteAllNotifications(): Promise<{ deleted: number }> {
    return apiClient.delete('/notifications/all');
  }

  async getUnreadCount(): Promise<{ count: number; by_category: Record<NotificationCategory, number> }> {
    return apiClient.get('/notifications/unread-count');
  }

  // ============ PREFERENCES ============

  async getPreferences(): Promise<NotificationPreferences> {
    return apiClient.get('/notifications/preferences');
  }

  async updatePreferences(preferences: Partial<NotificationPreferences>): Promise<NotificationPreferences> {
    return apiClient.patch('/notifications/preferences', preferences);
  }

  async toggleNotificationType(type: NotificationType, channel: 'email' | 'sms' | 'push' | 'in_app', enabled: boolean): Promise<void> {
    return apiClient.post('/notifications/preferences/toggle', { type, channel, enabled });
  }

  async setQuietHours(quietHours: {
    enabled: boolean;
    start: string;
    end: string;
    timezone: string;
  }): Promise<void> {
    return apiClient.post('/notifications/preferences/quiet-hours', quietHours);
  }

  // ============ PUSH NOTIFICATIONS ============

  async registerPushToken(token: string, platform: 'web' | 'ios' | 'android'): Promise<void> {
    return apiClient.post('/notifications/push/register', { token, platform });
  }

  async unregisterPushToken(token: string): Promise<void> {
    return apiClient.post('/notifications/push/unregister', { token });
  }

  async testPushNotification(): Promise<void> {
    return apiClient.post('/notifications/push/test');
  }

  // ============ ADMIN: SEND NOTIFICATIONS ============

  async sendNotification(data: {
    user_ids?: string[];
    role?: string;
    property_id?: string;
    type: NotificationType;
    title: string;
    message: string;
    action_url?: string;
    channels?: ('email' | 'sms' | 'push' | 'in_app')[];
    schedule_at?: string;
  }): Promise<{
    queued: number;
    sent: number;
  }> {
    return apiClient.post('/notifications/send', data);
  }

  async sendBulkNotification(data: {
    filter: {
      property_ids?: string[];
      roles?: string[];
      tenant_status?: string[];
    };
    type: NotificationType;
    title: string;
    message: string;
    action_url?: string;
    channels: ('email' | 'sms' | 'push' | 'in_app')[];
    schedule_at?: string;
  }): Promise<{ job_id: string; estimated_recipients: number }> {
    return apiClient.post('/notifications/send-bulk', data);
  }

  // ============ TEMPLATES ============

  async getTemplates(): Promise<NotificationTemplate[]> {
    return apiClient.get('/notifications/templates');
  }

  async getTemplate(id: string): Promise<NotificationTemplate> {
    return apiClient.get(`/notifications/templates/${id}`);
  }

  async updateTemplate(id: string, data: Partial<NotificationTemplate>): Promise<NotificationTemplate> {
    return apiClient.patch(`/notifications/templates/${id}`, data);
  }

  async previewTemplate(id: string, data: Record<string, any>): Promise<{
    subject?: string;
    body: string;
  }> {
    return apiClient.post(`/notifications/templates/${id}/preview`, { data });
  }

  async resetTemplate(id: string): Promise<NotificationTemplate> {
    return apiClient.post(`/notifications/templates/${id}/reset`);
  }

  // ============ NOTIFICATION LOGS ============

  async getNotificationLogs(params?: {
    type?: NotificationType;
    channel?: string;
    status?: 'sent' | 'delivered' | 'failed' | 'bounced';
    user_id?: string;
    start_date?: string;
    end_date?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    logs: {
      id: string;
      type: NotificationType;
      channel: string;
      recipient: string;
      status: string;
      error_message?: string;
      sent_at: string;
      delivered_at?: string;
    }[];
    total: number;
  }> {
    return apiClient.get('/notifications/logs', { params });
  }

  async getDeliveryStats(params?: {
    start_date?: string;
    end_date?: string;
  }): Promise<{
    total_sent: number;
    delivered: number;
    failed: number;
    delivery_rate: number;
    by_channel: {
      channel: string;
      sent: number;
      delivered: number;
      rate: number;
    }[];
    by_type: {
      type: NotificationType;
      sent: number;
      delivered: number;
    }[];
  }> {
    return apiClient.get('/notifications/stats', { params });
  }

  // ============ SUBSCRIPTION ============

  async subscribeToWebSocket(): Promise<WebSocket> {
    const wsUrl = `${apiClient.defaults.baseURL?.replace('http', 'ws')}/notifications/ws`;
    return new WebSocket(wsUrl);
  }
}

export const notificationsApi = new NotificationsApi();
export default notificationsApi;
