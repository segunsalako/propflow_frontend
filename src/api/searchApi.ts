// Search API Client
// src/api/searchApi.ts

import { apiClient } from './client';

export interface SearchResult {
  id: string;
  type: 'property' | 'unit' | 'tenant' | 'lease' | 'work_order' | 'vendor' | 'lead' | 'payment' | 'document';
  title: string;
  subtitle?: string;
  description?: string;
  highlights?: string[];
  url: string;
  metadata?: Record<string, any>;
  score: number;
}

export interface SearchSuggestion {
  text: string;
  type: string;
  count?: number;
}

export interface SearchFilters {
  types?: string[];
  property_id?: string;
  status?: string[];
  date_range?: {
    start: string;
    end: string;
  };
  amount_range?: {
    min: number;
    max: number;
  };
}

export interface SavedSearch {
  id: string;
  name: string;
  query: string;
  filters: SearchFilters;
  created_at: string;
}

export interface RecentSearch {
  query: string;
  timestamp: string;
  results_count: number;
}

class SearchApi {
  // ============ GLOBAL SEARCH ============

  async search(query: string, filters?: SearchFilters, limit?: number, offset?: number): Promise<{
    results: SearchResult[];
    total: number;
    facets: {
      type: { value: string; count: number }[];
      property: { value: string; count: number }[];
      status: { value: string; count: number }[];
    };
    took_ms: number;
  }> {
    return apiClient.post('/search', {
      query,
      filters,
      limit: limit || 20,
      offset: offset || 0
    });
  }

  async quickSearch(query: string, limit?: number): Promise<SearchResult[]> {
    return apiClient.get('/search/quick', {
      params: { q: query, limit: limit || 10 }
    });
  }

  async getSuggestions(query: string): Promise<SearchSuggestion[]> {
    return apiClient.get('/search/suggestions', { params: { q: query } });
  }

  // ============ ENTITY-SPECIFIC SEARCH ============

  async searchProperties(query: string, filters?: {
    status?: string;
    type?: string;
    city?: string;
    state?: string;
    min_units?: number;
    max_units?: number;
  }): Promise<{
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    units: number;
    occupancy_rate: number;
    status: string;
  }[]> {
    return apiClient.get('/search/properties', { params: { q: query, ...filters } });
  }

  async searchUnits(query: string, filters?: {
    property_id?: string;
    status?: string;
    bedrooms?: number;
    min_rent?: number;
    max_rent?: number;
    available_before?: string;
  }): Promise<{
    id: string;
    unit_number: string;
    property_name: string;
    bedrooms: number;
    bathrooms: number;
    rent_amount: number;
    status: string;
    tenant_name?: string;
  }[]> {
    return apiClient.get('/search/units', { params: { q: query, ...filters } });
  }

  async searchTenants(query: string, filters?: {
    property_id?: string;
    status?: string;
    has_balance?: boolean;
    lease_expiring_days?: number;
  }): Promise<{
    id: string;
    name: string;
    email: string;
    phone: string;
    property_name: string;
    unit_number: string;
    balance: number;
    lease_end?: string;
  }[]> {
    return apiClient.get('/search/tenants', { params: { q: query, ...filters } });
  }

  async searchLeases(query: string, filters?: {
    property_id?: string;
    status?: string;
    expiring_within_days?: number;
  }): Promise<{
    id: string;
    tenant_name: string;
    property_name: string;
    unit_number: string;
    start_date: string;
    end_date: string;
    rent_amount: number;
    status: string;
  }[]> {
    return apiClient.get('/search/leases', { params: { q: query, ...filters } });
  }

  async searchWorkOrders(query: string, filters?: {
    property_id?: string;
    status?: string;
    priority?: string;
    category?: string;
    assigned_to?: string;
  }): Promise<{
    id: string;
    work_order_number: string;
    title: string;
    property_name: string;
    unit_number?: string;
    priority: string;
    status: string;
    created_at: string;
  }[]> {
    return apiClient.get('/search/work-orders', { params: { q: query, ...filters } });
  }

  async searchVendors(query: string, filters?: {
    category?: string;
    status?: string;
    min_rating?: number;
  }): Promise<{
    id: string;
    company_name: string;
    contact_name: string;
    category: string;
    phone: string;
    email: string;
    rating: number;
    status: string;
  }[]> {
    return apiClient.get('/search/vendors', { params: { q: query, ...filters } });
  }

  async searchLeads(query: string, filters?: {
    property_id?: string;
    status?: string;
    source?: string;
    assigned_to?: string;
  }): Promise<{
    id: string;
    name: string;
    email: string;
    phone: string;
    source: string;
    status: string;
    property_interest: string;
    created_at: string;
  }[]> {
    return apiClient.get('/search/leads', { params: { q: query, ...filters } });
  }

  async searchPayments(query: string, filters?: {
    property_id?: string;
    tenant_id?: string;
    status?: string;
    payment_method?: string;
    start_date?: string;
    end_date?: string;
    min_amount?: number;
    max_amount?: number;
  }): Promise<{
    id: string;
    payment_number: string;
    tenant_name: string;
    property_name: string;
    amount: number;
    payment_method: string;
    status: string;
    payment_date: string;
  }[]> {
    return apiClient.get('/search/payments', { params: { q: query, ...filters } });
  }

  async searchDocuments(query: string, filters?: {
    type?: string;
    property_id?: string;
    tenant_id?: string;
    created_after?: string;
    created_before?: string;
  }): Promise<{
    id: string;
    name: string;
    type: string;
    property_name?: string;
    tenant_name?: string;
    size: number;
    created_at: string;
    url: string;
  }[]> {
    return apiClient.get('/search/documents', { params: { q: query, ...filters } });
  }

  // ============ SAVED SEARCHES ============

  async getSavedSearches(): Promise<SavedSearch[]> {
    return apiClient.get('/search/saved');
  }

  async saveSearch(data: Omit<SavedSearch, 'id' | 'created_at'>): Promise<SavedSearch> {
    return apiClient.post('/search/saved', data);
  }

  async deleteSavedSearch(id: string): Promise<void> {
    return apiClient.delete(`/search/saved/${id}`);
  }

  // ============ RECENT SEARCHES ============

  async getRecentSearches(): Promise<RecentSearch[]> {
    return apiClient.get('/search/recent');
  }

  async clearRecentSearches(): Promise<void> {
    return apiClient.delete('/search/recent');
  }

  // ============ ADVANCED SEARCH ============

  async advancedSearch(params: {
    entity_type: string;
    conditions: {
      field: string;
      operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'between' | 'in' | 'is_null' | 'is_not_null';
      value: any;
    }[];
    sort_by?: string;
    sort_direction?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
  }): Promise<{
    results: any[];
    total: number;
  }> {
    return apiClient.post('/search/advanced', params);
  }

  // ============ AI SEARCH ============

  async naturalLanguageSearch(query: string): Promise<{
    interpreted_query: string;
    results: SearchResult[];
    suggestions?: string[];
  }> {
    return apiClient.post('/search/ai', { query });
  }
}

export const searchApi = new SearchApi();
export default searchApi;
