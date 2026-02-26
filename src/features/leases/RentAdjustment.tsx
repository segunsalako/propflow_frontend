// Rent Adjustment Tools Component
// src/features/leases/RentAdjustment.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  Calculator,
  Building,
  Home,
  Users,
  Calendar,
  ArrowRight,
  Check,
  AlertTriangle,
  Loader2,
  Download,
  Filter,
  ChevronDown,
  ChevronRight,
  Search
} from 'lucide-react';
import { format, addMonths } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface RentUnit {
  id: string;
  property_id: string;
  property_name: string;
  unit_number: string;
  tenant_name: string;
  current_rent: number;
  market_rent: number;
  last_increase_date?: string;
  months_since_increase: number;
  lease_end_date: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  rent_per_sqft: number;
  market_rent_per_sqft: number;
  recommended_increase: number;
  recommended_new_rent: number;
  selected?: boolean;
}

interface MarketData {
  avg_rent_1br: number;
  avg_rent_2br: number;
  avg_rent_3br: number;
  avg_rent_per_sqft: number;
  yoy_change: number;
}

interface AdjustmentScenario {
  name: string;
  description: string;
  percentage: number;
}

const rentAdjustmentApi = {
  getUnits: async (propertyId?: string): Promise<RentUnit[]> => {
    const response = await apiClient.get('/rent-adjustment/units', {
      params: { property_id: propertyId }
    });
    return response.data;
  },
  getMarketData: async (zipCode: string): Promise<MarketData> => {
    const response = await apiClient.get('/rent-adjustment/market-data', {
      params: { zip_code: zipCode }
    });
    return response.data;
  },
  calculateAdjustment: async (
    unitIds: string[],
    percentage: number,
    effectiveDate: string
  ): Promise<{ total_increase: number; avg_increase: number }> => {
    const response = await apiClient.post('/rent-adjustment/calculate', {
      unit_ids: unitIds,
      percentage,
      effective_date: effectiveDate
    });
    return response.data;
  },
  applyAdjustments: async (
    adjustments: Array<{ unit_id: string; new_rent: number }>,
    effectiveDate: string,
    notifyTenants: boolean
  ): Promise<void> => {
    await apiClient.post('/rent-adjustment/apply', {
      adjustments,
      effective_date: effectiveDate,
      notify_tenants: notifyTenants
    });
  },
  exportAnalysis: async (unitIds: string[]): Promise<Blob> => {
    const response = await apiClient.post('/rent-adjustment/export', 
      { unit_ids: unitIds },
      { responseType: 'blob' }
    );
    return response.data;
  }
};

const adjustmentScenarios: AdjustmentScenario[] = [
  { name: 'Conservative', description: 'Below market increase', percentage: 2 },
  { name: 'Moderate', description: 'Market-rate increase', percentage: 3.5 },
  { name: 'Aggressive', description: 'Above market increase', percentage: 5 },
  { name: 'Custom', description: 'Set your own rate', percentage: 0 }
];

export const RentAdjustment: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [units, setUnits] = useState<RentUnit[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<AdjustmentScenario>(adjustmentScenarios[1]);
  const [customPercentage, setCustomPercentage] = useState(3.5);
  const [effectiveDate, setEffectiveDate] = useState(
    format(addMonths(new Date(), 2), 'yyyy-MM-dd')
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [propertyFilter, setPropertyFilter] = useState<string>('all');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [expandedProperties, setExpandedProperties] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadUnits();
  }, []);

  const loadUnits = async () => {
    try {
      setLoading(true);
      const data = await rentAdjustmentApi.getUnits();
      setUnits(data.map(u => ({ ...u, selected: false })));
    } catch (error) {
      showToast('Failed to load rent data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleUnitSelection = (unitId: string) => {
    setUnits(prev => prev.map(u =>
      u.id === unitId ? { ...u, selected: !u.selected } : u
    ));
  };

  const selectAllInProperty = (propertyId: string) => {
    const propertyUnits = units.filter(u => u.property_id === propertyId);
    const allSelected = propertyUnits.every(u => u.selected);
    setUnits(prev => prev.map(u =>
      u.property_id === propertyId ? { ...u, selected: !allSelected } : u
    ));
  };

  const togglePropertyExpanded = (propertyId: string) => {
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

  const adjustmentPercentage = selectedScenario.name === 'Custom' 
    ? customPercentage 
    : selectedScenario.percentage;

  const calculateNewRent = (currentRent: number) => {
    return Math.round(currentRent * (1 + adjustmentPercentage / 100));
  };

  const filteredUnits = useMemo(() => {
    return units.filter(u => {
      if (propertyFilter !== 'all' && u.property_id !== propertyFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          u.tenant_name.toLowerCase().includes(query) ||
          u.unit_number.toLowerCase().includes(query) ||
          u.property_name.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [units, propertyFilter, searchQuery]);

  const groupedUnits = useMemo(() => {
    return filteredUnits.reduce((groups, unit) => {
      if (!groups[unit.property_id]) {
        groups[unit.property_id] = {
          name: unit.property_name,
          units: []
        };
      }
      groups[unit.property_id].units.push(unit);
      return groups;
    }, {} as Record<string, { name: string; units: RentUnit[] }>);
  }, [filteredUnits]);

  const selectedUnits = units.filter(u => u.selected);
  
  const summary = useMemo(() => {
    if (selectedUnits.length === 0) return null;
    
    const totalCurrentRent = selectedUnits.reduce((sum, u) => sum + u.current_rent, 0);
    const totalNewRent = selectedUnits.reduce((sum, u) => sum + calculateNewRent(u.current_rent), 0);
    const totalIncrease = totalNewRent - totalCurrentRent;
    const avgIncrease = totalIncrease / selectedUnits.length;
    const annualIncrease = totalIncrease * 12;

    return {
      totalCurrentRent,
      totalNewRent,
      totalIncrease,
      avgIncrease,
      annualIncrease,
      unitCount: selectedUnits.length
    };
  }, [selectedUnits, adjustmentPercentage]);

  const properties = useMemo(() => {
    return [...new Set(units.map(u => ({ id: u.property_id, name: u.property_name })))];
  }, [units]);

  const handleExport = async () => {
    try {
      const blob = await rentAdjustmentApi.exportAnalysis(selectedUnits.map(u => u.id));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rent-analysis-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      showToast('Failed to export analysis', 'error');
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
          <h1 className="text-2xl font-bold text-gray-900">Rent Adjustment</h1>
          <p className="text-gray-500 mt-1">Analyze and adjust rent across your portfolio</p>
        </div>
        <div className="flex items-center gap-3">
          {selectedUnits.length > 0 && (
            <>
              <button
                onClick={handleExport}
                className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
              >
                <Download size={18} />
                Export Analysis
              </button>
              <button
                onClick={() => setShowApplyModal(true)}
                className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
              >
                <Check size={18} />
                Apply to {selectedUnits.length} Units
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {/* Adjustment Settings */}
        <div className="col-span-1 space-y-4">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Adjustment Settings</h3>
            
            {/* Scenarios */}
            <div className="space-y-2 mb-6">
              {adjustmentScenarios.map(scenario => (
                <button
                  key={scenario.name}
                  onClick={() => setSelectedScenario(scenario)}
                  className={`w-full p-3 rounded-lg text-left transition ${
                    selectedScenario.name === scenario.name
                      ? 'bg-violet-100 border-2 border-violet-500'
                      : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                  }`}
                >
                  <p className="font-medium text-gray-900">{scenario.name}</p>
                  <p className="text-sm text-gray-500">{scenario.description}</p>
                  {scenario.name !== 'Custom' && (
                    <p className="text-lg font-bold text-violet-600 mt-1">+{scenario.percentage}%</p>
                  )}
                </button>
              ))}
            </div>

            {/* Custom Percentage */}
            {selectedScenario.name === 'Custom' && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Increase %
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={customPercentage}
                    onChange={(e) => setCustomPercentage(parseFloat(e.target.value))}
                    step={0.5}
                    min={0}
                    max={100}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <span className="text-gray-500">%</span>
                </div>
              </div>
            )}

            {/* Effective Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Effective Date
              </label>
              <input
                type="date"
                value={effectiveDate}
                onChange={(e) => setEffectiveDate(e.target.value)}
                min={format(new Date(), 'yyyy-MM-dd')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          {/* Summary */}
          {summary && (
            <div className="bg-violet-50 rounded-xl p-6">
              <h3 className="font-semibold text-violet-900 mb-4">Adjustment Summary</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-violet-700">Selected Units</span>
                  <span className="font-medium text-violet-900">{summary.unitCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-violet-700">Current Monthly</span>
                  <span className="font-medium text-violet-900">${summary.totalCurrentRent.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-violet-700">New Monthly</span>
                  <span className="font-medium text-violet-900">${summary.totalNewRent.toLocaleString()}</span>
                </div>
                <div className="border-t border-violet-200 pt-3">
                  <div className="flex justify-between">
                    <span className="text-violet-700">Monthly Increase</span>
                    <span className="font-bold text-emerald-600">+${summary.totalIncrease.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-violet-700">Annual Increase</span>
                    <span className="font-bold text-emerald-600">+${summary.annualIncrease.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Units List */}
        <div className="col-span-3">
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-4 mb-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search tenants or units..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <select
                value={propertyFilter}
                onChange={(e) => setPropertyFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="all">All Properties</option>
                {properties.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Units by Property */}
          <div className="space-y-4">
            {Object.entries(groupedUnits).map(([propertyId, group]) => {
              const isExpanded = expandedProperties.has(propertyId);
              const selectedInProperty = group.units.filter(u => u.selected).length;
              const propertyCurrentRent = group.units.reduce((sum, u) => sum + u.current_rent, 0);
              const propertyNewRent = group.units.reduce((sum, u) => sum + calculateNewRent(u.current_rent), 0);

              return (
                <div key={propertyId} className="bg-white rounded-xl shadow-sm overflow-hidden">
                  {/* Property Header */}
                  <div
                    className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                    onClick={() => togglePropertyExpanded(propertyId)}
                  >
                    <div className="flex items-center gap-4">
                      {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-violet-100 rounded-lg">
                          <Building className="text-violet-600" size={20} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900">{group.name}</h3>
                          <p className="text-sm text-gray-500">
                            {group.units.length} units • {selectedInProperty} selected
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-right">
                        <p className="text-gray-500">Current</p>
                        <p className="font-medium">${propertyCurrentRent.toLocaleString()}/mo</p>
                      </div>
                      <ArrowRight className="text-gray-400" size={18} />
                      <div className="text-right">
                        <p className="text-gray-500">New</p>
                        <p className="font-medium text-emerald-600">${propertyNewRent.toLocaleString()}/mo</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          selectAllInProperty(propertyId);
                        }}
                        className="px-3 py-1 text-violet-600 hover:bg-violet-50 rounded"
                      >
                        {group.units.every(u => u.selected) ? 'Deselect All' : 'Select All'}
                      </button>
                    </div>
                  </div>

                  {/* Units Table */}
                  {isExpanded && (
                    <div className="border-t">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="w-12 px-4 py-3"></th>
                            <th className="px-4 py-3 text-left font-medium text-gray-500">Unit</th>
                            <th className="px-4 py-3 text-left font-medium text-gray-500">Tenant</th>
                            <th className="px-4 py-3 text-right font-medium text-gray-500">Current</th>
                            <th className="px-4 py-3 text-right font-medium text-gray-500">Market</th>
                            <th className="px-4 py-3 text-right font-medium text-gray-500">New Rent</th>
                            <th className="px-4 py-3 text-right font-medium text-gray-500">Change</th>
                            <th className="px-4 py-3 text-left font-medium text-gray-500">Last Increase</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {group.units.map(unit => {
                            const newRent = calculateNewRent(unit.current_rent);
                            const increase = newRent - unit.current_rent;
                            const belowMarket = unit.current_rent < unit.market_rent;

                            return (
                              <tr
                                key={unit.id}
                                className={`hover:bg-gray-50 cursor-pointer ${unit.selected ? 'bg-violet-50' : ''}`}
                                onClick={() => toggleUnitSelection(unit.id)}
                              >
                                <td className="px-4 py-3">
                                  <input
                                    type="checkbox"
                                    checked={unit.selected}
                                    onChange={() => {}}
                                    className="rounded border-gray-300 text-violet-600"
                                  />
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-2">
                                    <Home size={14} className="text-gray-400" />
                                    <span className="font-medium">{unit.unit_number}</span>
                                    <span className="text-gray-400">
                                      {unit.bedrooms}BR • {unit.sqft}sqft
                                    </span>
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-gray-700">{unit.tenant_name}</td>
                                <td className="px-4 py-3 text-right font-medium">
                                  ${unit.current_rent.toLocaleString()}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <span className={belowMarket ? 'text-amber-600' : 'text-gray-500'}>
                                    ${unit.market_rent.toLocaleString()}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right font-medium text-violet-600">
                                  ${newRent.toLocaleString()}
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <span className="text-emerald-600 font-medium">
                                    +${increase} ({adjustmentPercentage}%)
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-gray-500">
                                  {unit.last_increase_date 
                                    ? format(new Date(unit.last_increase_date), 'MMM yyyy')
                                    : 'Never'}
                                  {unit.months_since_increase >= 12 && (
                                    <AlertTriangle className="inline ml-2 text-amber-500" size={14} />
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
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && summary && (
        <ApplyAdjustmentModal
          selectedUnits={selectedUnits}
          adjustmentPercentage={adjustmentPercentage}
          effectiveDate={effectiveDate}
          summary={summary}
          onClose={() => setShowApplyModal(false)}
          onApply={() => {
            setShowApplyModal(false);
            loadUnits();
          }}
        />
      )}
    </div>
  );
};

// Apply Adjustment Modal
interface ApplyAdjustmentModalProps {
  selectedUnits: RentUnit[];
  adjustmentPercentage: number;
  effectiveDate: string;
  summary: {
    totalCurrentRent: number;
    totalNewRent: number;
    totalIncrease: number;
    annualIncrease: number;
    unitCount: number;
  };
  onClose: () => void;
  onApply: () => void;
}

const ApplyAdjustmentModal: React.FC<ApplyAdjustmentModalProps> = ({
  selectedUnits,
  adjustmentPercentage,
  effectiveDate,
  summary,
  onClose,
  onApply
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [notifyTenants, setNotifyTenants] = useState(true);

  const handleApply = async () => {
    try {
      setLoading(true);
      const adjustments = selectedUnits.map(unit => ({
        unit_id: unit.id,
        new_rent: Math.round(unit.current_rent * (1 + adjustmentPercentage / 100))
      }));
      
      await rentAdjustmentApi.applyAdjustments(adjustments, effectiveDate, notifyTenants);
      showToast(`Rent adjusted for ${selectedUnits.length} units`, 'success');
      onApply();
    } catch (error) {
      showToast('Failed to apply adjustments', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Confirm Rent Adjustment" size="md">
      <div className="space-y-6">
        <div className="p-4 bg-violet-50 rounded-lg">
          <h3 className="font-semibold text-violet-900 mb-3">Adjustment Summary</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-violet-700">Units Affected</p>
              <p className="font-bold text-violet-900">{summary.unitCount}</p>
            </div>
            <div>
              <p className="text-violet-700">Increase</p>
              <p className="font-bold text-violet-900">+{adjustmentPercentage}%</p>
            </div>
            <div>
              <p className="text-violet-700">Monthly Increase</p>
              <p className="font-bold text-emerald-600">+${summary.totalIncrease.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-violet-700">Annual Impact</p>
              <p className="font-bold text-emerald-600">+${summary.annualIncrease.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div>
          <p className="text-sm text-gray-500">Effective Date</p>
          <p className="font-medium text-gray-900">
            {format(new Date(effectiveDate), 'MMMM d, yyyy')}
          </p>
        </div>

        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={notifyTenants}
            onChange={(e) => setNotifyTenants(e.target.checked)}
            className="rounded border-gray-300 text-violet-600"
          />
          <div>
            <p className="font-medium text-gray-900">Notify tenants</p>
            <p className="text-sm text-gray-500">Send rent increase notices via email</p>
          </div>
        </label>

        <div className="p-4 bg-amber-50 rounded-lg flex gap-3">
          <AlertTriangle className="text-amber-600 flex-shrink-0" size={20} />
          <div className="text-sm text-amber-800">
            <p className="font-medium">Please confirm this action</p>
            <p>This will create rent increase notices and update lease terms. This action cannot be undone.</p>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Apply Adjustments
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default RentAdjustment;
