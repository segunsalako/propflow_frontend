// AI API Client
// src/api/aiApi.ts

import { apiClient } from './client';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  metadata?: {
    tool_calls?: any[];
    citations?: any[];
    confidence?: number;
  };
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  context?: {
    property_id?: string;
    tenant_id?: string;
    work_order_id?: string;
  };
  created_at: string;
  updated_at: string;
}

export interface LeadScoreResult {
  score: number;
  tier: 'hot' | 'warm' | 'cold';
  factors: {
    name: string;
    impact: number;
    description: string;
  }[];
  recommended_actions: string[];
}

export interface ChurnPrediction {
  tenant_id: string;
  tenant_name: string;
  risk_score: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  factors: {
    name: string;
    weight: number;
  }[];
  recommended_actions: string[];
  predicted_move_out_date?: string;
}

export interface RentRecommendation {
  unit_id: string;
  current_rent: number;
  recommended_rent: number;
  confidence: number;
  market_comparison: {
    avg_market_rent: number;
    percentile: number;
  };
  factors: string[];
}

export interface MaintenancePrediction {
  unit_id: string;
  predictions: {
    category: string;
    probability: number;
    estimated_cost: number;
    recommended_action: string;
    priority: string;
  }[];
}

export interface DocumentAnalysis {
  document_type: string;
  extracted_data: Record<string, any>;
  confidence: number;
  warnings?: string[];
  suggestions?: string[];
}

export interface SmartSearchResult {
  type: string;
  id: string;
  title: string;
  description: string;
  relevance_score: number;
  highlights: string[];
}

class AIApi {
  // ============ CHAT / ASSISTANT ============

  async chat(message: string, sessionId?: string, context?: Record<string, any>): Promise<{
    response: string;
    session_id: string;
    suggestions?: string[];
  }> {
    return apiClient.post('/ai/chat', { message, session_id: sessionId, context });
  }

  async getChatSessions(): Promise<ChatSession[]> {
    return apiClient.get('/ai/chat/sessions');
  }

  async getChatSession(id: string): Promise<ChatSession> {
    return apiClient.get(`/ai/chat/sessions/${id}`);
  }

  async deleteChatSession(id: string): Promise<void> {
    return apiClient.delete(`/ai/chat/sessions/${id}`);
  }

  async streamChat(message: string, sessionId?: string, onChunk?: (chunk: string) => void): Promise<void> {
    const response = await fetch(`${apiClient.defaults.baseURL}/ai/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': apiClient.defaults.headers.common['Authorization'] as string
      },
      body: JSON.stringify({ message, session_id: sessionId })
    });

    const reader = response.body?.getReader();
    if (!reader) return;

    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value);
      onChunk?.(chunk);
    }
  }

  // ============ LEAD SCORING ============

  async scoreLead(leadId: string): Promise<LeadScoreResult> {
    return apiClient.post(`/ai/leads/${leadId}/score`);
  }

  async batchScoreLeads(leadIds: string[]): Promise<{ lead_id: string; score: LeadScoreResult }[]> {
    return apiClient.post('/ai/leads/batch-score', { lead_ids: leadIds });
  }

  async getLeadScoringInsights(): Promise<{
    total_scored: number;
    score_distribution: { tier: string; count: number }[];
    top_factors: { name: string; frequency: number }[];
  }> {
    return apiClient.get('/ai/leads/scoring-insights');
  }

  // ============ CHURN PREDICTION ============

  async predictChurn(tenantId: string): Promise<ChurnPrediction> {
    return apiClient.post(`/ai/tenants/${tenantId}/predict-churn`);
  }

  async getChurnRiskReport(): Promise<{
    high_risk: ChurnPrediction[];
    medium_risk: ChurnPrediction[];
    at_risk_revenue: number;
  }> {
    return apiClient.get('/ai/tenants/churn-report');
  }

  async getRetentionRecommendations(tenantId: string): Promise<{
    recommendations: string[];
    estimated_impact: number;
  }> {
    return apiClient.get(`/ai/tenants/${tenantId}/retention-recommendations`);
  }

  // ============ RENT OPTIMIZATION ============

  async getSmartRentRecommendation(unitId: string): Promise<RentRecommendation> {
    return apiClient.post(`/ai/units/${unitId}/rent-recommendation`);
  }

  async getBulkRentRecommendations(propertyId?: string): Promise<RentRecommendation[]> {
    const params = propertyId ? { property_id: propertyId } : {};
    return apiClient.get('/ai/rent-recommendations', { params });
  }

  async getMarketAnalysis(params: {
    property_id?: string;
    zip_code?: string;
    bedrooms?: number;
  }): Promise<{
    avg_rent: number;
    median_rent: number;
    rent_range: { min: number; max: number };
    trends: { period: string; change_percent: number }[];
    comparable_units: any[];
  }> {
    return apiClient.get('/ai/market-analysis', { params });
  }

  // ============ MAINTENANCE PREDICTION ============

  async predictMaintenance(unitId: string): Promise<MaintenancePrediction> {
    return apiClient.post(`/ai/units/${unitId}/predict-maintenance`);
  }

  async getMaintenanceInsights(propertyId?: string): Promise<{
    upcoming_predictions: MaintenancePrediction[];
    estimated_costs: { category: string; amount: number }[];
    high_priority_items: number;
  }> {
    const params = propertyId ? { property_id: propertyId } : {};
    return apiClient.get('/ai/maintenance-insights', { params });
  }

  async categorizeWorkOrder(description: string): Promise<{
    category: string;
    subcategory: string;
    priority: string;
    confidence: number;
  }> {
    return apiClient.post('/ai/work-orders/categorize', { description });
  }

  // ============ DOCUMENT AI ============

  async analyzeDocument(file: File): Promise<DocumentAnalysis> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/ai/documents/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  async extractLeaseData(leaseId: string): Promise<{
    extracted_data: Record<string, any>;
    warnings: string[];
    missing_fields: string[];
  }> {
    return apiClient.post(`/ai/documents/leases/${leaseId}/extract`);
  }

  async generateDocument(params: {
    template_type: string;
    data: Record<string, any>;
  }): Promise<{ document_url: string }> {
    return apiClient.post('/ai/documents/generate', params);
  }

  // ============ SMART SEARCH ============

  async smartSearch(query: string, filters?: {
    types?: string[];
    property_id?: string;
    date_range?: { start: string; end: string };
  }): Promise<SmartSearchResult[]> {
    return apiClient.post('/ai/search', { query, filters });
  }

  async getSearchSuggestions(query: string): Promise<string[]> {
    return apiClient.get('/ai/search/suggestions', { params: { query } });
  }

  // ============ COMMUNICATION AI ============

  async generateEmail(params: {
    type: string;
    context: Record<string, any>;
    tone?: string;
  }): Promise<{
    subject: string;
    body: string;
    suggestions?: string[];
  }> {
    return apiClient.post('/ai/communications/generate-email', params);
  }

  async summarizeConversation(messages: string[]): Promise<{
    summary: string;
    key_points: string[];
    action_items: string[];
  }> {
    return apiClient.post('/ai/communications/summarize', { messages });
  }

  async classifySentiment(text: string): Promise<{
    sentiment: 'positive' | 'neutral' | 'negative';
    confidence: number;
    urgency: 'low' | 'medium' | 'high';
  }> {
    return apiClient.post('/ai/communications/sentiment', { text });
  }

  // ============ INSIGHTS & REPORTING ============

  async getPortfolioInsights(): Promise<{
    summary: string;
    highlights: string[];
    concerns: string[];
    opportunities: string[];
    metrics: Record<string, any>;
  }> {
    return apiClient.get('/ai/insights/portfolio');
  }

  async generateReport(params: {
    type: string;
    period: { start: string; end: string };
    property_id?: string;
    include_recommendations?: boolean;
  }): Promise<{
    report_url: string;
    key_findings: string[];
  }> {
    return apiClient.post('/ai/reports/generate', params);
  }

  async askQuestion(question: string, context?: {
    property_id?: string;
    report_type?: string;
    time_period?: string;
  }): Promise<{
    answer: string;
    sources: { type: string; id: string; title: string }[];
    confidence: number;
  }> {
    return apiClient.post('/ai/ask', { question, context });
  }

  // ============ LEASING AI ============

  async generateListingDescription(unitId: string): Promise<{
    description: string;
    highlights: string[];
    seo_keywords: string[];
  }> {
    return apiClient.post(`/ai/leasing/units/${unitId}/generate-listing`);
  }

  async qualifyLead(data: {
    lead_id: string;
    responses: Record<string, string>;
  }): Promise<{
    qualified: boolean;
    score: number;
    next_steps: string[];
    concerns: string[];
  }> {
    return apiClient.post('/ai/leasing/qualify', data);
  }

  async suggestFollowUp(leadId: string): Promise<{
    recommended_action: string;
    suggested_message: string;
    best_time: string;
    channel: string;
  }> {
    return apiClient.get(`/ai/leasing/leads/${leadId}/follow-up`);
  }
}

export const aiApi = new AIApi();
export default aiApi;
