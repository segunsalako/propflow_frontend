// CRM API Client
// src/api/crmApi.ts

import { apiClient } from './client';

export interface Lead {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  secondary_phone?: string;
  source: string;
  source_detail?: string;
  stage: string;
  score: number;
  property_id?: string;
  property_name?: string;
  unit_type_preference?: string;
  bedrooms_min?: number;
  bedrooms_max?: number;
  budget_min?: number;
  budget_max?: number;
  move_in_date?: string;
  move_in_flexibility?: string;
  pets?: boolean;
  pet_details?: any;
  occupants?: number;
  current_address?: string;
  employment_status?: string;
  employer?: string;
  income_range?: string;
  special_requirements?: string;
  assigned_to?: string;
  assigned_to_name?: string;
  last_contacted_at?: string;
  created_at: string;
  tags?: string[];
}

export interface PipelineStage {
  id: string;
  name: string;
  count: number;
  leads: Lead[];
}

export interface CreateLeadData {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  source: string;
  property_id?: string;
  unit_type_preference?: string;
  budget_min?: number;
  budget_max?: number;
  move_in_date?: string;
  bedrooms_min?: number;
  bedrooms_max?: number;
  assigned_to?: string;
  tags?: string[];
}

export interface Tour {
  id: string;
  lead_id: string;
  property_id: string;
  unit_id?: string;
  scheduled_date: string;
  scheduled_time: string;
  duration_minutes: number;
  tour_type: 'in_person' | 'virtual' | 'self_guided';
  agent_id?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  notes?: string;
  virtual_tour_link?: string;
  access_code?: string;
}

export interface FollowUp {
  id: string;
  lead_id: string;
  type: string;
  due_date: string;
  due_time?: string;
  priority: 'low' | 'medium' | 'high';
  description: string;
  status: 'pending' | 'completed' | 'cancelled';
  assigned_to?: string;
}

export interface Communication {
  id: string;
  lead_id: string;
  type: 'email' | 'sms' | 'call' | 'voicemail' | 'in_person' | 'chat';
  direction: 'inbound' | 'outbound';
  subject?: string;
  body?: string;
  status: string;
  duration_seconds?: number;
  recording_url?: string;
  created_at: string;
}

export interface Activity {
  id: string;
  lead_id: string;
  type: string;
  description: string;
  user_id?: string;
  user_name?: string;
  metadata?: any;
  created_at: string;
}

export interface Note {
  id: string;
  lead_id: string;
  content: string;
  user_id: string;
  user_name: string;
  created_at: string;
}

export interface CRMStats {
  total_leads: number;
  new_today: number;
  tours_scheduled: number;
  conversion_rate: number;
  by_stage: Record<string, number>;
  by_source: Record<string, number>;
}

export interface ConversionFunnel {
  from: string;
  to: string;
  count: number;
  converted: number;
  conversion_rate: string;
}

export interface AgentPerformance {
  agent_id: string;
  agent_name: string;
  leads_assigned: number;
  tours_completed: number;
  leases_signed: number;
  conversion_rate: string;
  avg_response_time_minutes?: number;
}

class CRMApi {
  // ============ LEADS ============

  async getLeads(filters: Record<string, any> = {}): Promise<Lead[]> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, String(value));
    });
    return apiClient.get(`/crm/leads?${params.toString()}`);
  }

  async getPipeline(filters: Record<string, any> = {}): Promise<PipelineStage[]> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, String(value));
    });
    return apiClient.get(`/crm/pipeline?${params.toString()}`);
  }

  async getLead(id: string): Promise<Lead> {
    return apiClient.get(`/crm/leads/${id}`);
  }

  async createLead(data: CreateLeadData): Promise<Lead> {
    return apiClient.post('/crm/leads', data);
  }

  async updateLead(id: string, updates: Partial<Lead>): Promise<Lead> {
    return apiClient.patch(`/crm/leads/${id}`, updates);
  }

  async deleteLead(id: string, reason: string): Promise<void> {
    return apiClient.delete(`/crm/leads/${id}`, { data: { reason } });
  }

  async moveToPipeline(id: string, stage: string, notes?: string): Promise<Lead> {
    return apiClient.post(`/crm/leads/${id}/stage`, { stage, notes });
  }

  async reassignLead(id: string, assignedTo: string, reason?: string): Promise<void> {
    return apiClient.post(`/crm/leads/${id}/assign`, { assigned_to: assignedTo, reason });
  }

  async recalculateScore(id: string): Promise<{ score: number }> {
    return apiClient.post(`/crm/leads/${id}/score`);
  }

  // ============ COMMUNICATIONS ============

  async getCommunications(leadId: string, filters: Record<string, any> = {}): Promise<Communication[]> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, String(value));
    });
    return apiClient.get(`/crm/leads/${leadId}/communications?${params.toString()}`);
  }

  async logCommunication(leadId: string, data: Partial<Communication>): Promise<Communication> {
    return apiClient.post(`/crm/leads/${leadId}/communications`, data);
  }

  async sendEmail(leadId: string, data: { subject: string; body: string; template?: string }): Promise<any> {
    return apiClient.post(`/crm/leads/${leadId}/email`, data);
  }

  async sendSMS(leadId: string, message: string): Promise<any> {
    return apiClient.post(`/crm/leads/${leadId}/sms`, { message });
  }

  async initiateCall(leadId: string): Promise<any> {
    return apiClient.post(`/crm/leads/${leadId}/call`);
  }

  // ============ TOURS ============

  async getTours(filters: Record<string, any> = {}): Promise<Tour[]> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, String(value));
    });
    return apiClient.get(`/crm/tours?${params.toString()}`);
  }

  async getTodaysTours(): Promise<Tour[]> {
    return apiClient.get('/crm/tours/today');
  }

  async scheduleTour(leadId: string, data: Partial<Tour>): Promise<Tour> {
    return apiClient.post(`/crm/leads/${leadId}/tours`, data);
  }

  async updateTour(tourId: string, updates: Partial<Tour>): Promise<Tour> {
    return apiClient.patch(`/crm/tours/${tourId}`, updates);
  }

  async completeTour(tourId: string, feedback: {
    rating?: number;
    interest_level: 'high' | 'medium' | 'low';
    notes?: string;
    objections?: string[];
    units_shown?: string[];
    preferred_unit?: string;
  }): Promise<Tour> {
    return apiClient.post(`/crm/tours/${tourId}/complete`, feedback);
  }

  async cancelTour(tourId: string, reason: string): Promise<Tour> {
    return apiClient.post(`/crm/tours/${tourId}/cancel`, { reason });
  }

  async markTourNoShow(tourId: string): Promise<Tour> {
    return apiClient.post(`/crm/tours/${tourId}/no-show`);
  }

  // ============ FOLLOW-UPS ============

  async getFollowUps(leadId?: string, filters: Record<string, any> = {}): Promise<FollowUp[]> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, String(value));
    });
    
    if (leadId) {
      return apiClient.get(`/crm/leads/${leadId}/follow-ups?${params.toString()}`);
    }
    return apiClient.get(`/crm/follow-ups?${params.toString()}`);
  }

  async getOverdueFollowUps(): Promise<FollowUp[]> {
    return apiClient.get('/crm/follow-ups/overdue');
  }

  async getTodaysFollowUps(): Promise<FollowUp[]> {
    return apiClient.get('/crm/follow-ups/today');
  }

  async createFollowUp(leadId: string, data: Partial<FollowUp>): Promise<FollowUp> {
    return apiClient.post(`/crm/leads/${leadId}/follow-ups`, data);
  }

  async completeFollowUp(followUpId: string, outcome: {
    result: string;
    notes?: string;
    next_action?: string;
    next_follow_up?: Partial<FollowUp>;
  }): Promise<FollowUp> {
    return apiClient.post(`/crm/follow-ups/${followUpId}/complete`, outcome);
  }

  // ============ ACTIVITIES & NOTES ============

  async getActivities(leadId: string, limit?: number): Promise<Activity[]> {
    const params = limit ? `?limit=${limit}` : '';
    return apiClient.get(`/crm/leads/${leadId}/activities${params}`);
  }

  async getNotes(leadId: string): Promise<Note[]> {
    return apiClient.get(`/crm/leads/${leadId}/notes`);
  }

  async addNote(leadId: string, content: string): Promise<Note> {
    return apiClient.post(`/crm/leads/${leadId}/notes`, { content });
  }

  // ============ ANALYTICS ============

  async getStats(): Promise<CRMStats> {
    return apiClient.get('/crm/analytics/stats');
  }

  async getConversionFunnel(dateRange: { start: string; end: string }): Promise<ConversionFunnel[]> {
    return apiClient.get(`/crm/analytics/funnel?start_date=${dateRange.start}&end_date=${dateRange.end}`);
  }

  async getLeadSourceAnalytics(dateRange: { start: string; end: string }): Promise<any[]> {
    return apiClient.get(`/crm/analytics/sources?start_date=${dateRange.start}&end_date=${dateRange.end}`);
  }

  async getAgentPerformance(dateRange: { start: string; end: string }): Promise<AgentPerformance[]> {
    return apiClient.get(`/crm/analytics/agents?start_date=${dateRange.start}&end_date=${dateRange.end}`);
  }

  async getResponseTimeAnalytics(dateRange: { start: string; end: string }): Promise<any> {
    return apiClient.get(`/crm/analytics/response-time?start_date=${dateRange.start}&end_date=${dateRange.end}`);
  }

  // ============ AUTOMATIONS ============

  async getAutomations(): Promise<any[]> {
    return apiClient.get('/crm/automations');
  }

  async createAutomation(data: any): Promise<any> {
    return apiClient.post('/crm/automations', data);
  }

  async updateAutomation(id: string, updates: any): Promise<any> {
    return apiClient.patch(`/crm/automations/${id}`, updates);
  }

  async deleteAutomation(id: string): Promise<void> {
    return apiClient.delete(`/crm/automations/${id}`);
  }

  // ============ BULK OPERATIONS ============

  async bulkUpdateLeads(leadIds: string[], updates: Partial<Lead>): Promise<any> {
    return apiClient.post('/crm/leads/bulk/update', { lead_ids: leadIds, updates });
  }

  async bulkAssignLeads(leadIds: string[], assignedTo: string): Promise<any> {
    return apiClient.post('/crm/leads/bulk/assign', { lead_ids: leadIds, assigned_to: assignedTo });
  }

  async bulkSendEmail(leadIds: string[], emailData: { subject: string; body: string }): Promise<any> {
    return apiClient.post('/crm/leads/bulk/email', { lead_ids: leadIds, ...emailData });
  }

  // ============ IMPORT/EXPORT ============

  async importLeads(data: any[]): Promise<{ imported: number; errors: any[] }> {
    return apiClient.post('/crm/leads/import', { data });
  }

  async exportLeads(filters: Record<string, any> = {}): Promise<Blob> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, String(value));
    });
    return apiClient.get(`/crm/leads/export?${params.toString()}`, {
      responseType: 'blob'
    });
  }
}

export const crmApi = new CRMApi();
export default crmApi;
