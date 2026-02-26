// Integrations API Client
// src/api/integrationsApi.ts

import { apiClient } from './client';

export interface Integration {
  id: string;
  name: string;
  provider: string;
  category: 'accounting' | 'banking' | 'communications' | 'marketing' | 'screening' | 'payments' | 'smart_home' | 'documents' | 'analytics';
  description: string;
  icon?: string;
  status: 'connected' | 'disconnected' | 'error' | 'pending';
  connected_at?: string;
  last_sync?: string;
  sync_status?: string;
  settings?: Record<string, any>;
  credentials?: Record<string, any>;
  features: string[];
  required_scopes?: string[];
}

export interface IntegrationCategory {
  id: string;
  name: string;
  description: string;
  integrations: Integration[];
}

export interface OAuthConfig {
  client_id: string;
  auth_url: string;
  redirect_uri: string;
  scopes: string[];
}

export interface WebhookConfig {
  id: string;
  integration_id: string;
  url: string;
  events: string[];
  active: boolean;
  secret?: string;
  created_at: string;
}

export interface SyncLog {
  id: string;
  integration_id: string;
  type: string;
  status: 'success' | 'error' | 'in_progress';
  records_processed?: number;
  records_created?: number;
  records_updated?: number;
  errors?: string[];
  started_at: string;
  completed_at?: string;
}

class IntegrationsApi {
  // ============ INTEGRATIONS LIST ============

  async getIntegrations(): Promise<Integration[]> {
    return apiClient.get('/integrations');
  }

  async getIntegrationsByCategory(): Promise<IntegrationCategory[]> {
    return apiClient.get('/integrations/by-category');
  }

  async getIntegration(id: string): Promise<Integration> {
    return apiClient.get(`/integrations/${id}`);
  }

  async getAvailableIntegrations(): Promise<Integration[]> {
    return apiClient.get('/integrations/available');
  }

  // ============ CONNECTION ============

  async connect(provider: string, credentials?: Record<string, any>): Promise<Integration> {
    return apiClient.post(`/integrations/${provider}/connect`, credentials);
  }

  async disconnect(id: string): Promise<void> {
    return apiClient.post(`/integrations/${id}/disconnect`);
  }

  async getOAuthUrl(provider: string): Promise<{ url: string; state: string }> {
    return apiClient.get(`/integrations/${provider}/oauth/url`);
  }

  async handleOAuthCallback(provider: string, code: string, state: string): Promise<Integration> {
    return apiClient.post(`/integrations/${provider}/oauth/callback`, { code, state });
  }

  async refreshToken(id: string): Promise<void> {
    return apiClient.post(`/integrations/${id}/refresh-token`);
  }

  // ============ SETTINGS ============

  async updateSettings(id: string, settings: Record<string, any>): Promise<Integration> {
    return apiClient.patch(`/integrations/${id}/settings`, settings);
  }

  async testConnection(id: string): Promise<{ success: boolean; message?: string }> {
    return apiClient.post(`/integrations/${id}/test`);
  }

  // ============ SYNC ============

  async sync(id: string, options?: { full?: boolean }): Promise<SyncLog> {
    return apiClient.post(`/integrations/${id}/sync`, options);
  }

  async getSyncLogs(id: string, limit?: number): Promise<SyncLog[]> {
    return apiClient.get(`/integrations/${id}/sync-logs`, { params: { limit } });
  }

  async getSyncStatus(id: string): Promise<{
    last_sync: string;
    status: string;
    next_scheduled: string;
  }> {
    return apiClient.get(`/integrations/${id}/sync-status`);
  }

  // ============ WEBHOOKS ============

  async getWebhooks(integrationId: string): Promise<WebhookConfig[]> {
    return apiClient.get(`/integrations/${integrationId}/webhooks`);
  }

  async createWebhook(integrationId: string, data: {
    events: string[];
    url?: string;
  }): Promise<WebhookConfig> {
    return apiClient.post(`/integrations/${integrationId}/webhooks`, data);
  }

  async deleteWebhook(integrationId: string, webhookId: string): Promise<void> {
    return apiClient.delete(`/integrations/${integrationId}/webhooks/${webhookId}`);
  }

  // ============ SPECIFIC INTEGRATIONS ============

  // QuickBooks
  async getQuickBooksAccounts(): Promise<any[]> {
    return apiClient.get('/integrations/quickbooks/accounts');
  }

  async syncQuickBooksTransactions(params?: {
    start_date?: string;
    end_date?: string;
  }): Promise<SyncLog> {
    return apiClient.post('/integrations/quickbooks/sync/transactions', params);
  }

  async mapQuickBooksAccount(mapping: {
    propflow_account_id: string;
    quickbooks_account_id: string;
  }): Promise<void> {
    return apiClient.post('/integrations/quickbooks/account-mapping', mapping);
  }

  // Stripe
  async getStripeBalance(): Promise<{ available: number; pending: number }> {
    return apiClient.get('/integrations/stripe/balance');
  }

  async getStripePaymentMethods(): Promise<any[]> {
    return apiClient.get('/integrations/stripe/payment-methods');
  }

  // Plaid
  async createPlaidLinkToken(): Promise<{ link_token: string }> {
    return apiClient.post('/integrations/plaid/link-token');
  }

  async exchangePlaidPublicToken(publicToken: string): Promise<void> {
    return apiClient.post('/integrations/plaid/exchange-token', { public_token: publicToken });
  }

  async getPlaidAccounts(): Promise<any[]> {
    return apiClient.get('/integrations/plaid/accounts');
  }

  async getPlaidTransactions(params?: {
    start_date?: string;
    end_date?: string;
    account_id?: string;
  }): Promise<any[]> {
    return apiClient.get('/integrations/plaid/transactions', { params });
  }

  // Twilio
  async sendSMS(data: {
    to: string;
    message: string;
    from?: string;
  }): Promise<{ sid: string; status: string }> {
    return apiClient.post('/integrations/twilio/sms', data);
  }

  async getSMSHistory(limit?: number): Promise<any[]> {
    return apiClient.get('/integrations/twilio/sms/history', { params: { limit } });
  }

  // DocuSign
  async createDocuSignEnvelope(data: {
    template_id: string;
    signers: { email: string; name: string; role: string }[];
    custom_fields?: Record<string, string>;
  }): Promise<{ envelope_id: string; signing_url: string }> {
    return apiClient.post('/integrations/docusign/envelopes', data);
  }

  async getDocuSignEnvelopeStatus(envelopeId: string): Promise<{
    status: string;
    signers: { email: string; status: string; signed_at?: string }[];
  }> {
    return apiClient.get(`/integrations/docusign/envelopes/${envelopeId}`);
  }

  async getDocuSignTemplates(): Promise<any[]> {
    return apiClient.get('/integrations/docusign/templates');
  }

  // Smart Home (various providers)
  async getSmartHomeDevices(): Promise<any[]> {
    return apiClient.get('/integrations/smart-home/devices');
  }

  async controlSmartHomeDevice(deviceId: string, action: {
    command: string;
    value?: any;
  }): Promise<void> {
    return apiClient.post(`/integrations/smart-home/devices/${deviceId}/control`, action);
  }

  async getSmartHomeLockCodes(deviceId: string): Promise<any[]> {
    return apiClient.get(`/integrations/smart-home/devices/${deviceId}/codes`);
  }

  async createSmartHomeLockCode(deviceId: string, data: {
    name: string;
    code: string;
    valid_from?: string;
    valid_until?: string;
  }): Promise<any> {
    return apiClient.post(`/integrations/smart-home/devices/${deviceId}/codes`, data);
  }

  // Zillow / Rental Listings
  async syncListings(): Promise<SyncLog> {
    return apiClient.post('/integrations/listings/sync');
  }

  async getListingsSyncStatus(): Promise<{
    zillow: { synced: number; errors: number };
    apartments_com: { synced: number; errors: number };
    realtor_com: { synced: number; errors: number };
  }> {
    return apiClient.get('/integrations/listings/status');
  }

  // Background Screening
  async getScreeningProviders(): Promise<any[]> {
    return apiClient.get('/integrations/screening/providers');
  }

  async submitScreeningRequest(data: {
    provider: string;
    applicant_id: string;
    package_type: string;
  }): Promise<{ request_id: string; status: string }> {
    return apiClient.post('/integrations/screening/submit', data);
  }

  async getScreeningResult(requestId: string): Promise<any> {
    return apiClient.get(`/integrations/screening/results/${requestId}`);
  }
}

export const integrationsApi = new IntegrationsApi();
export default integrationsApi;
