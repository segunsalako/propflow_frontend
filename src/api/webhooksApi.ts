// Webhooks API Client
// src/api/webhooksApi.ts

import apiClient from './client';

export interface WebhookEndpoint {
  id: string;
  name: string;
  url: string;
  events: string[];
  secret: string;
  enabled: boolean;
  created_at: string;
  last_delivery?: {
    timestamp: string;
    status: 'success' | 'failed';
    response_code?: number;
    error?: string;
  };
}

export interface WebhookEvent {
  id: string;
  webhook_id: string;
  event_type: string;
  payload: Record<string, any>;
  delivered: boolean;
  delivery_attempts: number;
  last_attempt_at?: string;
  last_response_code?: number;
  created_at: string;
}

export interface WebhookDelivery {
  id: string;
  webhook_id: string;
  event_id: string;
  url: string;
  request_headers: Record<string, string>;
  request_body: string;
  response_code: number;
  response_headers?: Record<string, string>;
  response_body?: string;
  duration_ms: number;
  success: boolean;
  error?: string;
  timestamp: string;
}

export const webhooksApi = {
  /**
   * Get all webhook endpoints
   */
  getWebhooks: async (): Promise<WebhookEndpoint[]> => {
    const response = await apiClient.get('/webhooks');
    return response.data;
  },

  /**
   * Get a single webhook endpoint
   */
  getWebhook: async (id: string): Promise<WebhookEndpoint> => {
    const response = await apiClient.get(`/webhooks/${id}`);
    return response.data;
  },

  /**
   * Create a new webhook endpoint
   */
  createWebhook: async (data: {
    name: string;
    url: string;
    events: string[];
  }): Promise<WebhookEndpoint> => {
    const response = await apiClient.post('/webhooks', data);
    return response.data;
  },

  /**
   * Update a webhook endpoint
   */
  updateWebhook: async (
    id: string,
    data: Partial<{
      name: string;
      url: string;
      events: string[];
      enabled: boolean;
    }>
  ): Promise<WebhookEndpoint> => {
    const response = await apiClient.patch(`/webhooks/${id}`, data);
    return response.data;
  },

  /**
   * Delete a webhook endpoint
   */
  deleteWebhook: async (id: string): Promise<void> => {
    await apiClient.delete(`/webhooks/${id}`);
  },

  /**
   * Rotate webhook secret
   */
  rotateSecret: async (id: string): Promise<{ secret: string }> => {
    const response = await apiClient.post(`/webhooks/${id}/rotate-secret`);
    return response.data;
  },

  /**
   * Test a webhook endpoint
   */
  testWebhook: async (id: string): Promise<{
    success: boolean;
    response_code?: number;
    duration_ms?: number;
    error?: string;
  }> => {
    const response = await apiClient.post(`/webhooks/${id}/test`);
    return response.data;
  },

  /**
   * Get webhook events
   */
  getWebhookEvents: async (
    webhookId: string,
    params?: {
      event_type?: string;
      delivered?: boolean;
      limit?: number;
      offset?: number;
    }
  ): Promise<{ events: WebhookEvent[]; total: number }> => {
    const response = await apiClient.get(`/webhooks/${webhookId}/events`, { params });
    return response.data;
  },

  /**
   * Retry a failed webhook event
   */
  retryEvent: async (webhookId: string, eventId: string): Promise<{
    success: boolean;
    response_code?: number;
    error?: string;
  }> => {
    const response = await apiClient.post(`/webhooks/${webhookId}/events/${eventId}/retry`);
    return response.data;
  },

  /**
   * Get webhook deliveries (delivery history)
   */
  getDeliveries: async (
    webhookId: string,
    params?: {
      success?: boolean;
      limit?: number;
      offset?: number;
    }
  ): Promise<{ deliveries: WebhookDelivery[]; total: number }> => {
    const response = await apiClient.get(`/webhooks/${webhookId}/deliveries`, { params });
    return response.data;
  },

  /**
   * Get a single delivery details
   */
  getDelivery: async (webhookId: string, deliveryId: string): Promise<WebhookDelivery> => {
    const response = await apiClient.get(`/webhooks/${webhookId}/deliveries/${deliveryId}`);
    return response.data;
  },

  /**
   * Get available webhook event types
   */
  getEventTypes: async (): Promise<{
    category: string;
    events: {
      id: string;
      name: string;
      description: string;
      payload_schema?: Record<string, any>;
    }[];
  }[]> => {
    const response = await apiClient.get('/webhooks/event-types');
    return response.data;
  },

  /**
   * Get webhook statistics
   */
  getWebhookStats: async (
    webhookId: string,
    params?: {
      period?: '24h' | '7d' | '30d';
    }
  ): Promise<{
    total_events: number;
    successful_deliveries: number;
    failed_deliveries: number;
    avg_response_time_ms: number;
    deliveries_by_status: Record<string, number>;
    deliveries_by_day: { date: string; success: number; failed: number }[];
  }> => {
    const response = await apiClient.get(`/webhooks/${webhookId}/stats`, { params });
    return response.data;
  }
};

export default webhooksApi;
