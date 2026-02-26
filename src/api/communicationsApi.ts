// Communications API Client
// src/api/communicationsApi.ts

import { apiClient } from './client';

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name: string;
  sender_type: 'staff' | 'tenant' | 'owner' | 'vendor' | 'system';
  recipient_ids: string[];
  subject?: string;
  body: string;
  attachments?: MessageAttachment[];
  read: boolean;
  read_at?: string;
  channel: 'email' | 'sms' | 'in_app' | 'push';
  status: 'sent' | 'delivered' | 'failed';
  metadata?: Record<string, any>;
  created_at: string;
}

export interface MessageAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
}

export interface Conversation {
  id: string;
  type: 'direct' | 'group' | 'broadcast';
  subject?: string;
  participants: {
    id: string;
    name: string;
    type: string;
    avatar?: string;
  }[];
  property_id?: string;
  property_name?: string;
  unit_id?: string;
  unit_number?: string;
  last_message?: Message;
  unread_count: number;
  created_at: string;
  updated_at: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  slug: string;
  category: string;
  subject: string;
  body_html: string;
  body_text: string;
  variables: string[];
  is_system: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'urgent';
  property_ids: string[];
  target_audience: 'all' | 'tenants' | 'owners' | 'vendors';
  channels: ('email' | 'sms' | 'in_app' | 'push')[];
  scheduled_at?: string;
  sent_at?: string;
  status: 'draft' | 'scheduled' | 'sent';
  delivery_stats?: {
    total: number;
    delivered: number;
    opened: number;
    failed: number;
  };
  created_by: string;
  created_at: string;
}

export interface NotificationPreferences {
  email: {
    rent_reminders: boolean;
    payment_receipts: boolean;
    maintenance_updates: boolean;
    lease_reminders: boolean;
    announcements: boolean;
    marketing: boolean;
  };
  sms: {
    rent_reminders: boolean;
    maintenance_updates: boolean;
    urgent_announcements: boolean;
  };
  push: {
    all_notifications: boolean;
    messages: boolean;
    maintenance: boolean;
    payments: boolean;
  };
}

class CommunicationsApi {
  // ============ MESSAGES ============

  async getMessages(filters?: {
    conversation_id?: string;
    channel?: string;
    unread_only?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<{ messages: Message[]; total: number }> {
    return apiClient.get('/communications/messages', { params: filters });
  }

  async getMessage(id: string): Promise<Message> {
    return apiClient.get(`/communications/messages/${id}`);
  }

  async sendMessage(data: {
    recipient_ids: string[];
    subject?: string;
    body: string;
    channel?: 'email' | 'sms' | 'in_app';
    conversation_id?: string;
    attachments?: File[];
    property_id?: string;
    unit_id?: string;
  }): Promise<Message> {
    const formData = new FormData();
    formData.append('recipient_ids', JSON.stringify(data.recipient_ids));
    if (data.subject) formData.append('subject', data.subject);
    formData.append('body', data.body);
    if (data.channel) formData.append('channel', data.channel);
    if (data.conversation_id) formData.append('conversation_id', data.conversation_id);
    if (data.property_id) formData.append('property_id', data.property_id);
    if (data.unit_id) formData.append('unit_id', data.unit_id);
    if (data.attachments) {
      data.attachments.forEach(file => formData.append('attachments', file));
    }
    return apiClient.post('/communications/messages', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  async markAsRead(messageId: string): Promise<void> {
    return apiClient.post(`/communications/messages/${messageId}/read`);
  }

  async markAllAsRead(conversationId?: string): Promise<void> {
    const data = conversationId ? { conversation_id: conversationId } : {};
    return apiClient.post('/communications/messages/mark-all-read', data);
  }

  async deleteMessage(id: string): Promise<void> {
    return apiClient.delete(`/communications/messages/${id}`);
  }

  // ============ CONVERSATIONS ============

  async getConversations(filters?: {
    type?: string;
    property_id?: string;
    unread_only?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ conversations: Conversation[]; total: number }> {
    return apiClient.get('/communications/conversations', { params: filters });
  }

  async getConversation(id: string): Promise<Conversation> {
    return apiClient.get(`/communications/conversations/${id}`);
  }

  async getConversationMessages(id: string, params?: {
    limit?: number;
    before?: string;
  }): Promise<Message[]> {
    return apiClient.get(`/communications/conversations/${id}/messages`, { params });
  }

  async createConversation(data: {
    type: 'direct' | 'group';
    participant_ids: string[];
    subject?: string;
    initial_message?: string;
    property_id?: string;
    unit_id?: string;
  }): Promise<Conversation> {
    return apiClient.post('/communications/conversations', data);
  }

  async archiveConversation(id: string): Promise<void> {
    return apiClient.post(`/communications/conversations/${id}/archive`);
  }

  async unarchiveConversation(id: string): Promise<void> {
    return apiClient.post(`/communications/conversations/${id}/unarchive`);
  }

  // ============ EMAIL TEMPLATES ============

  async getEmailTemplates(category?: string): Promise<EmailTemplate[]> {
    const params = category ? { category } : {};
    return apiClient.get('/communications/templates', { params });
  }

  async getEmailTemplate(id: string): Promise<EmailTemplate> {
    return apiClient.get(`/communications/templates/${id}`);
  }

  async createEmailTemplate(data: Omit<EmailTemplate, 'id' | 'is_system' | 'created_at' | 'updated_at'>): Promise<EmailTemplate> {
    return apiClient.post('/communications/templates', data);
  }

  async updateEmailTemplate(id: string, data: Partial<EmailTemplate>): Promise<EmailTemplate> {
    return apiClient.patch(`/communications/templates/${id}`, data);
  }

  async deleteEmailTemplate(id: string): Promise<void> {
    return apiClient.delete(`/communications/templates/${id}`);
  }

  async previewEmailTemplate(id: string, data: Record<string, any>): Promise<{
    subject: string;
    body_html: string;
    body_text: string;
  }> {
    return apiClient.post(`/communications/templates/${id}/preview`, { data });
  }

  async sendTemplatedEmail(data: {
    template_id: string;
    recipient_ids: string[];
    variables: Record<string, any>;
    schedule_at?: string;
  }): Promise<{ sent: number; failed: number }> {
    return apiClient.post('/communications/templates/send', data);
  }

  // ============ ANNOUNCEMENTS ============

  async getAnnouncements(filters?: {
    status?: string;
    property_id?: string;
    type?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ announcements: Announcement[]; total: number }> {
    return apiClient.get('/communications/announcements', { params: filters });
  }

  async getAnnouncement(id: string): Promise<Announcement> {
    return apiClient.get(`/communications/announcements/${id}`);
  }

  async createAnnouncement(data: Omit<Announcement, 'id' | 'sent_at' | 'status' | 'delivery_stats' | 'created_by' | 'created_at'>): Promise<Announcement> {
    return apiClient.post('/communications/announcements', data);
  }

  async updateAnnouncement(id: string, data: Partial<Announcement>): Promise<Announcement> {
    return apiClient.patch(`/communications/announcements/${id}`, data);
  }

  async sendAnnouncement(id: string): Promise<Announcement> {
    return apiClient.post(`/communications/announcements/${id}/send`);
  }

  async scheduleAnnouncement(id: string, scheduledAt: string): Promise<Announcement> {
    return apiClient.post(`/communications/announcements/${id}/schedule`, { scheduled_at: scheduledAt });
  }

  async cancelScheduledAnnouncement(id: string): Promise<Announcement> {
    return apiClient.post(`/communications/announcements/${id}/cancel`);
  }

  async deleteAnnouncement(id: string): Promise<void> {
    return apiClient.delete(`/communications/announcements/${id}`);
  }

  // ============ BULK MESSAGING ============

  async sendBulkEmail(data: {
    recipient_filter: {
      property_ids?: string[];
      tenant_status?: string[];
      has_balance?: boolean;
      lease_expiring_days?: number;
    };
    subject: string;
    body: string;
    schedule_at?: string;
  }): Promise<{ queued: number; estimated_send_time: string }> {
    return apiClient.post('/communications/bulk/email', data);
  }

  async sendBulkSMS(data: {
    recipient_filter: {
      property_ids?: string[];
      tenant_status?: string[];
    };
    message: string;
    schedule_at?: string;
  }): Promise<{ queued: number }> {
    return apiClient.post('/communications/bulk/sms', data);
  }

  async getBulkJobStatus(jobId: string): Promise<{
    status: 'queued' | 'processing' | 'completed' | 'failed';
    total: number;
    sent: number;
    failed: number;
    errors?: string[];
  }> {
    return apiClient.get(`/communications/bulk/jobs/${jobId}`);
  }

  // ============ NOTIFICATION PREFERENCES ============

  async getNotificationPreferences(userId?: string): Promise<NotificationPreferences> {
    const params = userId ? { user_id: userId } : {};
    return apiClient.get('/communications/preferences', { params });
  }

  async updateNotificationPreferences(preferences: Partial<NotificationPreferences>, userId?: string): Promise<NotificationPreferences> {
    const data = userId ? { ...preferences, user_id: userId } : preferences;
    return apiClient.patch('/communications/preferences', data);
  }

  // ============ SMS ============

  async sendSMS(data: {
    to: string;
    message: string;
    tenant_id?: string;
  }): Promise<{ message_id: string; status: string }> {
    return apiClient.post('/communications/sms/send', data);
  }

  async getSMSHistory(params?: {
    tenant_id?: string;
    property_id?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    messages: {
      id: string;
      to: string;
      from: string;
      body: string;
      status: string;
      direction: 'inbound' | 'outbound';
      created_at: string;
    }[];
    total: number;
  }> {
    return apiClient.get('/communications/sms/history', { params });
  }

  // ============ CALL TRACKING ============

  async getCallLogs(params?: {
    property_id?: string;
    start_date?: string;
    end_date?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    calls: {
      id: string;
      from: string;
      to: string;
      direction: 'inbound' | 'outbound';
      duration: number;
      status: string;
      recording_url?: string;
      property_id?: string;
      lead_id?: string;
      created_at: string;
    }[];
    total: number;
  }> {
    return apiClient.get('/communications/calls', { params });
  }

  async initiateCall(data: {
    to: string;
    from?: string;
    tenant_id?: string;
    lead_id?: string;
  }): Promise<{ call_id: string }> {
    return apiClient.post('/communications/calls/initiate', data);
  }

  // ============ ANALYTICS ============

  async getCommunicationStats(params?: {
    property_id?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<{
    emails_sent: number;
    emails_opened: number;
    open_rate: number;
    sms_sent: number;
    sms_delivered: number;
    calls_made: number;
    avg_response_time_hours: number;
    by_channel: { channel: string; count: number }[];
    by_day: { date: string; count: number }[];
  }> {
    return apiClient.get('/communications/stats', { params });
  }
}

export const communicationsApi = new CommunicationsApi();
export default communicationsApi;
