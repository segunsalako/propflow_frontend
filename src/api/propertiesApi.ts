// Properties API Client
// src/api/propertiesApi.ts

import { apiClient } from './client';

export interface Property {
  id: string;
  name: string;
  address: string;
  address2?: string;
  city: string;
  state: string;
  zip_code: string;
  country: string;
  property_type: 'apartment' | 'single_family' | 'condo' | 'townhouse' | 'commercial' | 'mixed_use';
  status: 'active' | 'inactive' | 'under_construction';
  year_built?: number;
  total_units: number;
  occupied_units: number;
  occupancy_rate: number;
  total_sqft?: number;
  lot_size?: number;
  parking_spaces?: number;
  stories?: number;
  amenities: string[];
  description?: string;
  images: string[];
  thumbnail?: string;
  owner_id?: string;
  owner_name?: string;
  management_fee_percent?: number;
  management_fee_flat?: number;
  latitude?: number;
  longitude?: number;
  created_at: string;
  updated_at: string;
}

export interface PropertyCreateData {
  name: string;
  address: string;
  address2?: string;
  city: string;
  state: string;
  zip_code: string;
  country?: string;
  property_type: string;
  year_built?: number;
  total_sqft?: number;
  lot_size?: number;
  parking_spaces?: number;
  stories?: number;
  amenities?: string[];
  description?: string;
  owner_id?: string;
  management_fee_percent?: number;
  management_fee_flat?: number;
}

export interface Unit {
  id: string;
  property_id: string;
  property_name: string;
  unit_number: string;
  unit_type: string;
  floor?: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  rent_amount: number;
  market_rent: number;
  deposit_amount: number;
  status: 'vacant' | 'occupied' | 'notice' | 'make_ready' | 'offline';
  available_date?: string;
  tenant_id?: string;
  tenant_name?: string;
  lease_id?: string;
  lease_end?: string;
  amenities: string[];
  features?: string[];
  description?: string;
  images: string[];
  floor_plan?: string;
  virtual_tour_url?: string;
  listing_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UnitCreateData {
  property_id: string;
  unit_number: string;
  unit_type: string;
  floor?: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  rent_amount: number;
  market_rent?: number;
  deposit_amount?: number;
  amenities?: string[];
  features?: string[];
  description?: string;
}

export interface Amenity {
  id: string;
  property_id: string;
  name: string;
  description?: string;
  type: 'common_area' | 'fitness' | 'recreation' | 'parking' | 'other';
  reservable: boolean;
  capacity?: number;
  operating_hours?: { day: string; open: string; close: string }[];
  rules?: string;
  images?: string[];
  created_at: string;
}

export interface PropertyStats {
  occupancy_rate: number;
  vacancy_rate: number;
  total_rent_potential: number;
  total_rent_collected: number;
  collection_rate: number;
  avg_rent: number;
  avg_rent_per_sqft: number;
  avg_days_to_lease: number;
  tenant_turnover_rate: number;
  maintenance_cost_per_unit: number;
  noi: number;
  cap_rate?: number;
}

class PropertiesApi {
  // ============ PROPERTIES CRUD ============

  async getProperties(filters?: {
    status?: string;
    property_type?: string;
    owner_id?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ properties: Property[]; total: number }> {
    return apiClient.get('/properties', { params: filters });
  }

  async getProperty(id: string): Promise<Property> {
    return apiClient.get(`/properties/${id}`);
  }

  async createProperty(data: PropertyCreateData): Promise<Property> {
    return apiClient.post('/properties', data);
  }

  async updateProperty(id: string, data: Partial<PropertyCreateData>): Promise<Property> {
    return apiClient.patch(`/properties/${id}`, data);
  }

  async deleteProperty(id: string): Promise<void> {
    return apiClient.delete(`/properties/${id}`);
  }

  async archiveProperty(id: string): Promise<void> {
    return apiClient.post(`/properties/${id}/archive`);
  }

  // ============ PROPERTY IMAGES ============

  async uploadPropertyImage(propertyId: string, file: File, setAsThumbnail?: boolean): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    if (setAsThumbnail) formData.append('thumbnail', 'true');
    return apiClient.post(`/properties/${propertyId}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  async deletePropertyImage(propertyId: string, imageUrl: string): Promise<void> {
    return apiClient.delete(`/properties/${propertyId}/images`, {
      data: { url: imageUrl }
    });
  }

  async setPropertyThumbnail(propertyId: string, imageUrl: string): Promise<void> {
    return apiClient.post(`/properties/${propertyId}/thumbnail`, { url: imageUrl });
  }

  // ============ PROPERTY STATS ============

  async getPropertyStats(id: string): Promise<PropertyStats> {
    return apiClient.get(`/properties/${id}/stats`);
  }

  async getPortfolioStats(): Promise<{
    total_properties: number;
    total_units: number;
    occupied_units: number;
    vacant_units: number;
    portfolio_occupancy: number;
    total_monthly_rent: number;
    total_collected: number;
    collection_rate: number;
    avg_rent: number;
    noi: number;
  }> {
    return apiClient.get('/properties/stats/portfolio');
  }

  // ============ UNITS CRUD ============

  async getUnits(filters?: {
    property_id?: string;
    status?: string;
    bedrooms?: number;
    min_rent?: number;
    max_rent?: number;
    available_before?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ units: Unit[]; total: number }> {
    return apiClient.get('/units', { params: filters });
  }

  async getUnit(id: string): Promise<Unit> {
    return apiClient.get(`/units/${id}`);
  }

  async createUnit(data: UnitCreateData): Promise<Unit> {
    return apiClient.post('/units', data);
  }

  async updateUnit(id: string, data: Partial<UnitCreateData>): Promise<Unit> {
    return apiClient.patch(`/units/${id}`, data);
  }

  async deleteUnit(id: string): Promise<void> {
    return apiClient.delete(`/units/${id}`);
  }

  async bulkCreateUnits(propertyId: string, units: Omit<UnitCreateData, 'property_id'>[]): Promise<Unit[]> {
    return apiClient.post(`/properties/${propertyId}/units/bulk`, { units });
  }

  // ============ UNIT IMAGES ============

  async uploadUnitImage(unitId: string, file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/units/${unitId}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  async deleteUnitImage(unitId: string, imageUrl: string): Promise<void> {
    return apiClient.delete(`/units/${unitId}/images`, {
      data: { url: imageUrl }
    });
  }

  async uploadFloorPlan(unitId: string, file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(`/units/${unitId}/floor-plan`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }

  // ============ UNIT STATUS ============

  async setUnitStatus(unitId: string, status: string, notes?: string): Promise<Unit> {
    return apiClient.post(`/units/${unitId}/status`, { status, notes });
  }

  async markUnitAvailable(unitId: string, availableDate: string): Promise<Unit> {
    return apiClient.post(`/units/${unitId}/available`, { available_date: availableDate });
  }

  async markUnitOffline(unitId: string, reason: string): Promise<Unit> {
    return apiClient.post(`/units/${unitId}/offline`, { reason });
  }

  // ============ LISTINGS ============

  async toggleListing(unitId: string, active: boolean): Promise<void> {
    return apiClient.post(`/units/${unitId}/listing`, { active });
  }

  async getActiveListings(filters?: {
    property_id?: string;
    bedrooms?: number;
    min_rent?: number;
    max_rent?: number;
  }): Promise<Unit[]> {
    return apiClient.get('/units/listings', { params: filters });
  }

  async syncListingsToILS(): Promise<{
    synced: number;
    errors: { unit_id: string; error: string }[];
  }> {
    return apiClient.post('/units/listings/sync');
  }

  // ============ AMENITIES ============

  async getAmenities(propertyId: string): Promise<Amenity[]> {
    return apiClient.get(`/properties/${propertyId}/amenities`);
  }

  async getAmenity(propertyId: string, amenityId: string): Promise<Amenity> {
    return apiClient.get(`/properties/${propertyId}/amenities/${amenityId}`);
  }

  async createAmenity(propertyId: string, data: Omit<Amenity, 'id' | 'property_id' | 'created_at'>): Promise<Amenity> {
    return apiClient.post(`/properties/${propertyId}/amenities`, data);
  }

  async updateAmenity(propertyId: string, amenityId: string, data: Partial<Amenity>): Promise<Amenity> {
    return apiClient.patch(`/properties/${propertyId}/amenities/${amenityId}`, data);
  }

  async deleteAmenity(propertyId: string, amenityId: string): Promise<void> {
    return apiClient.delete(`/properties/${propertyId}/amenities/${amenityId}`);
  }

  // ============ OCCUPANCY ============

  async getOccupancyHistory(propertyId: string, months?: number): Promise<{
    date: string;
    occupied: number;
    total: number;
    rate: number;
  }[]> {
    return apiClient.get(`/properties/${propertyId}/occupancy-history`, {
      params: { months }
    });
  }

  async getVacancyReport(propertyId?: string): Promise<{
    vacant_units: Unit[];
    total_potential_rent_loss: number;
    avg_days_vacant: number;
    upcoming_vacancies: {
      unit: Unit;
      move_out_date: string;
    }[];
  }> {
    const params = propertyId ? { property_id: propertyId } : {};
    return apiClient.get('/properties/reports/vacancy', { params });
  }

  // ============ RENT ANALYSIS ============

  async getRentComps(unitId: string): Promise<{
    current_rent: number;
    market_rent: number;
    comps: {
      address: string;
      bedrooms: number;
      bathrooms: number;
      sqft: number;
      rent: number;
      distance_miles: number;
    }[];
    recommendation: {
      suggested_rent: number;
      confidence: number;
      factors: string[];
    };
  }> {
    return apiClient.get(`/units/${unitId}/rent-comps`);
  }

  async getRentRoll(propertyId: string): Promise<{
    units: {
      unit_number: string;
      tenant_name: string;
      rent_amount: number;
      market_rent: number;
      lease_start: string;
      lease_end: string;
      balance: number;
    }[];
    total_rent: number;
    total_market_rent: number;
    total_balance: number;
  }> {
    return apiClient.get(`/properties/${propertyId}/rent-roll`);
  }
}

export const propertiesApi = new PropertiesApi();
export default propertiesApi;
