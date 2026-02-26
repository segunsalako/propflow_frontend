// Rent Roll Report Component
// src/features/reports/RentRollReport.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Download,
  Filter,
  Search,
  Building,
  Home,
  DollarSign,
  Calendar,
  Users,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  ChevronRight,
  Loader2,
  Printer,
  FileText,
  BarChart3,
  PieChart
} from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface RentRollEntry {
  id: string;
  property_id: string;
  property_name: string;
  unit_id: string;
  unit_number: string;
  unit_type: string;
  sqft: number;
  bedrooms: number;
  bathrooms: number;
  status: 'occupied' | 'vacant' | 'notice' | 'down';
  tenant_name?: string;
  tenant_id?: string;
  lease_start?: string;
  lease_end?: string;
  move_in_date?: string;
  market_rent: number;
  scheduled_rent?: number;
  actual_rent?: number;
  balance?: number;
  deposit?: number;
  pet_deposit?: number;
  other_charges?: number;
}

interface RentRollSummary {
  total_units: number;
  occupied_units: number;
  vacant_units: number;
  notice_units: number;
  down_units: number;
  occupancy_rate: number;
  total_market_rent: number;
  total_scheduled_rent: number;
  total_actual_rent: number;
  loss_to_lease: number;
  total_balance: number;
  average_rent: number;
  average_sqft_rent: number;
}

const rentRollApi = {
  getRentRoll: async (propertyId?: string): Promise<{ entries: RentRollEntry[]; summary: RentRollSummary }> => {
    const response = await apiClient.get('/reports/rent-roll', {
      params: { property_id: propertyId }
    });
    return response.data;
  },
  exportRentRoll: async (format: 'xlsx' | 'csv' | 'pdf', propertyId?: string): Promise<Blob> => {
    const response = await apiClient.get('/reports/rent-roll/export', {
      params: { format, property_id: propertyId },
      responseType: 'blob'
    });
    return response.data;
  }
};

const statusConfig = {
  occupied: { label: 'Occupied', color: 'bg-emerald-100 text-emerald-700' },
  vacant: { label: 'Vacant', color: 'bg-gray-100 text-gray-700' },
  notice: { label: 'Notice', color: 'bg-amber-100 text-amber-700' },
  down: { label: 'Down', color: 'bg-red-100 text-red-700' }
};

export const RentRollReport: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<RentRollEntry[]>([]);
  const [summary, setSummary] = useState<RentRollSummary | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedProperties, setExpandedProperties] = useState<Set<string>>(new Set());
  const [sortField, setSortField] = useState<string>('unit_number');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  useEffect(() => {
    loadRentRoll();
  }, [selectedProperty]);

  const loadRentRoll = async () => {
    try {
      setLoading(true);
      const data = await rentRollApi.getRentRoll(selectedProperty || undefined);
      setEntries(data.entries);
      setSummary(data.summary);
      
      // Expand all properties by default
      const propertyIds = new Set(data.entries.map(e => e.property_id));
      setExpandedProperties(propertyIds);
    } catch (error) {
      showToast('Failed to load rent roll', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'xlsx' | 'csv' | 'pdf') => {
    try {
      const blob = await rentRollApi.exportRentRoll(format, selectedProperty || undefined);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rent-roll-${format(new Date(), 'yyyy-MM-dd')}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Export downloaded', 'success');
    } catch (error) {
      showToast('Failed to export', 'error');
    }
  };

  const filteredEntries = useMemo(() => {
    return entries.filter(entry => {
      if (statusFilter !== 'all' && entry.status !== statusFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          entry.unit_number.toLowerCase().includes(query) ||
          entry.tenant_name?.toLowerCase().includes(query) ||
          entry.property_name.toLowerCase().includes(query)
        );
      }
      return true;
    }).sort((a, b) => {
      const aVal = a[sortField as keyof RentRollEntry];
      const bVal = b[sortField as keyof RentRollEntry];
      if (aVal === undefined) return 1;
      if (bVal === undefined) return -1;
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [entries, statusFilter, searchQuery, sortField, sortDirection]);

  const groupedEntries = useMemo(() => {
    return filteredEntries.reduce((groups, entry) => {
      if (!groups[entry.property_id]) {
        groups[entry.property_id] = {
          name: entry.property_name,
          entries: []
        };
      }
      groups[entry.property_id].entries.push(entry);
      return groups;
    }, {} as Record<string, { name: string; entries: RentRollEntry[] }>);
  }, [filteredEntries]);

  const toggleProperty = (propertyId: string) => {
    setExpandedProperties(prev => {
      const next = new Set(prev);
      if (next.has(propertyId)) {
        next.delete(propertyId);
      } else {
        next.add(propertyId);
      }
      return next;
    });
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rent Roll Report</h1>
          <p className="text-gray-500 mt-1">
            As of {format(new Date(), 'MMMM d, yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleExport('xlsx')}
            className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Download size={18} />
            Export Excel
          </button>
          <button
            onClick={() => handleExport('pdf')}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Printer size={18} />
            Print / PDF
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-6 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <Home size={16} />
              <span className="text-sm">Total Units</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{summary.total_units}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 text-emerald-600 mb-1">
              <TrendingUp size={16} />
              <span className="text-sm">Occupancy</span>
            </div>
            <p className="text-2xl font-bold text-emerald-600">{summary.occupancy_rate.toFixed(1)}%</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <DollarSign size={16} />
              <span className="text-sm">Market Rent</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">${summary.total_market_rent.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 text-gray-500 mb-1">
              <DollarSign size={16} />
              <span className="text-sm">Scheduled Rent</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">${summary.total_scheduled_rent.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 text-red-600 mb-1">
              <TrendingDown size={16} />
              <span className="text-sm">Loss to Lease</span>
            </div>
            <p className="text-2xl font-bold text-red-600">${summary.loss_to_lease.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 text-amber-600 mb-1">
              <DollarSign size={16} />
              <span className="text-sm">Total Balance</span>
            </div>
            <p className="text-2xl font-bold text-amber-600">${summary.total_balance.toLocaleString()}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search units or tenants..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="all">All</option>
              <option value="occupied">Occupied</option>
              <option value="vacant">Vacant</option>
              <option value="notice">Notice</option>
              <option value="down">Down</option>
            </select>
          </div>

          <div className="flex items-center border rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 ${viewMode === 'table' ? 'bg-violet-100 text-violet-600' : 'hover:bg-gray-100'}`}
            >
              <BarChart3 size={18} />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-2 ${viewMode === 'cards' ? 'bg-violet-100 text-violet-600' : 'hover:bg-gray-100'}`}
            >
              <PieChart size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Rent Roll Table */}
      {viewMode === 'table' && (
        <div className="space-y-4">
          {Object.entries(groupedEntries).map(([propertyId, group]) => {
            const isExpanded = expandedProperties.has(propertyId);
            const propertySummary = {
              units: group.entries.length,
              occupied: group.entries.filter(e => e.status === 'occupied').length,
              marketRent: group.entries.reduce((sum, e) => sum + e.market_rent, 0),
              scheduledRent: group.entries.reduce((sum, e) => sum + (e.scheduled_rent || 0), 0)
            };

            return (
              <div key={propertyId} className="bg-white rounded-xl shadow-sm overflow-hidden">
                {/* Property Header */}
                <button
                  onClick={() => toggleProperty(propertyId)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50"
                >
                  <div className="flex items-center gap-4">
                    {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                    <Building className="text-violet-600" size={20} />
                    <div className="text-left">
                      <h3 className="font-semibold text-gray-900">{group.name}</h3>
                      <p className="text-sm text-gray-500">
                        {propertySummary.occupied}/{propertySummary.units} occupied •{' '}
                        ${propertySummary.scheduledRent.toLocaleString()}/mo
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="text-right">
                      <p className="text-gray-500">Market Rent</p>
                      <p className="font-medium">${propertySummary.marketRent.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-500">Scheduled Rent</p>
                      <p className="font-medium">${propertySummary.scheduledRent.toLocaleString()}</p>
                    </div>
                  </div>
                </button>

                {/* Units Table */}
                {isExpanded && (
                  <div className="border-t overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th 
                            onClick={() => handleSort('unit_number')}
                            className="px-4 py-3 text-left font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
                          >
                            Unit
                          </th>
                          <th className="px-4 py-3 text-left font-medium text-gray-500">Type</th>
                          <th className="px-4 py-3 text-left font-medium text-gray-500">Status</th>
                          <th className="px-4 py-3 text-left font-medium text-gray-500">Tenant</th>
                          <th className="px-4 py-3 text-left font-medium text-gray-500">Lease End</th>
                          <th 
                            onClick={() => handleSort('market_rent')}
                            className="px-4 py-3 text-right font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
                          >
                            Market
                          </th>
                          <th 
                            onClick={() => handleSort('scheduled_rent')}
                            className="px-4 py-3 text-right font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
                          >
                            Scheduled
                          </th>
                          <th className="px-4 py-3 text-right font-medium text-gray-500">Balance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {group.entries.map(entry => {
                          const lossToLease = entry.market_rent - (entry.scheduled_rent || 0);
                          const daysUntilEnd = entry.lease_end 
                            ? differenceInDays(parseISO(entry.lease_end), new Date())
                            : null;

                          return (
                            <tr key={entry.id} className="hover:bg-gray-50">
                              <td className="px-4 py-3">
                                <p className="font-medium text-gray-900">{entry.unit_number}</p>
                                <p className="text-xs text-gray-500">{entry.sqft} sqft</p>
                              </td>
                              <td className="px-4 py-3 text-gray-500">
                                {entry.bedrooms}BR/{entry.bathrooms}BA
                              </td>
                              <td className="px-4 py-3">
                                <Badge className={statusConfig[entry.status].color} size="sm">
                                  {statusConfig[entry.status].label}
                                </Badge>
                              </td>
                              <td className="px-4 py-3">
                                {entry.tenant_name || (
                                  <span className="text-gray-400">-</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {entry.lease_end ? (
                                  <div>
                                    <p className="text-gray-900">
                                      {format(parseISO(entry.lease_end), 'MMM d, yyyy')}
                                    </p>
                                    {daysUntilEnd !== null && daysUntilEnd <= 60 && daysUntilEnd > 0 && (
                                      <p className="text-xs text-amber-600">{daysUntilEnd} days</p>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right">
                                ${entry.market_rent.toLocaleString()}
                              </td>
                              <td className="px-4 py-3 text-right">
                                {entry.scheduled_rent !== undefined ? (
                                  <div>
                                    <p className="text-gray-900">${entry.scheduled_rent.toLocaleString()}</p>
                                    {lossToLease > 0 && (
                                      <p className="text-xs text-red-600">-${lossToLease}</p>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-gray-400">-</span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right">
                                {entry.balance ? (
                                  <span className={entry.balance > 0 ? 'text-red-600 font-medium' : 'text-emerald-600'}>
                                    ${Math.abs(entry.balance).toLocaleString()}
                                  </span>
                                ) : (
                                  <span className="text-gray-400">$0</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Cards View */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-3 gap-4">
          {filteredEntries.map(entry => (
            <div key={entry.id} className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    Unit {entry.unit_number}
                  </h3>
                  <p className="text-sm text-gray-500">{entry.property_name}</p>
                </div>
                <Badge className={statusConfig[entry.status].color} size="sm">
                  {statusConfig[entry.status].label}
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Type</p>
                  <p className="font-medium">{entry.bedrooms}BR/{entry.bathrooms}BA</p>
                </div>
                <div>
                  <p className="text-gray-500">Sqft</p>
                  <p className="font-medium">{entry.sqft}</p>
                </div>
                <div>
                  <p className="text-gray-500">Market Rent</p>
                  <p className="font-medium">${entry.market_rent.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-gray-500">Scheduled</p>
                  <p className="font-medium">
                    {entry.scheduled_rent ? `$${entry.scheduled_rent.toLocaleString()}` : '-'}
                  </p>
                </div>
              </div>

              {entry.tenant_name && (
                <div className="mt-4 pt-4 border-t">
                  <div className="flex items-center gap-2">
                    <Users size={14} className="text-gray-400" />
                    <span className="text-sm text-gray-700">{entry.tenant_name}</span>
                  </div>
                  {entry.lease_end && (
                    <div className="flex items-center gap-2 mt-1">
                      <Calendar size={14} className="text-gray-400" />
                      <span className="text-sm text-gray-500">
                        Ends {format(parseISO(entry.lease_end), 'MMM d, yyyy')}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {filteredEntries.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <FileText className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Results</h3>
          <p className="text-gray-500 mt-1">No units match your filter criteria</p>
        </div>
      )}
    </div>
  );
};

export default RentRollReport;
