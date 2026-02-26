// Utility Billing Dashboard
// RUBS management, bill entry, allocations, submeters
// frontend/src/features/utilities/UtilityBillingDashboard.tsx

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Zap,
  Droplet,
  Flame,
  Trash2,
  Wifi,
  Plus,
  Upload,
  Calculator,
  DollarSign,
  Building2,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  ChevronRight,
  Download,
  Filter,
  Calendar,
  TrendingUp,
  Gauge,
} from 'lucide-react';
import { format } from 'date-fns';
import api from '../../services/api';

const UTILITY_ICONS: Record<string, any> = {
  electric: Zap,
  gas: Flame,
  water: Droplet,
  sewer: Droplet,
  trash: Trash2,
  internet: Wifi,
};

const UTILITY_COLORS: Record<string, string> = {
  electric: 'text-yellow-500 bg-yellow-100',
  gas: 'text-orange-500 bg-orange-100',
  water: 'text-blue-500 bg-blue-100',
  sewer: 'text-cyan-500 bg-cyan-100',
  trash: 'text-green-500 bg-green-100',
  internet: 'text-purple-500 bg-purple-100',
};

const ALLOCATION_METHODS = [
  { value: 'square_footage', label: 'Square Footage' },
  { value: 'occupant_count', label: 'Occupant Count' },
  { value: 'unit_count', label: 'Equal Split' },
  { value: 'bedroom_count', label: 'Bedroom Count' },
  { value: 'submeter', label: 'Submeter Reading' },
  { value: 'hybrid', label: 'Hybrid (50/50)' },
];

interface UtilityBill {
  id: string;
  utility_type: string;
  property_name: string;
  billing_period_start: string;
  billing_period_end: string;
  total_amount: number;
  total_usage: number;
  usage_unit: string;
  status: string;
  allocated_at: string;
}

export default function UtilityBillingDashboard() {
  const [selectedProperty, setSelectedProperty] = useState<string>('all');
  const [selectedUtilityType, setSelectedUtilityType] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'bills' | 'allocations' | 'submeters' | 'accounts'>('bills');
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [showAllocationModal, setShowAllocationModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState<UtilityBill | null>(null);

  const queryClient = useQueryClient();

  // Fetch properties
  const { data: properties } = useQuery({
    queryKey: ['properties-list'],
    queryFn: () => api.get('/properties').then(res => res.data),
  });

  // Fetch utility bills
  const { data: bills, isLoading: billsLoading } = useQuery<UtilityBill[]>({
    queryKey: ['utility-bills', selectedProperty, selectedUtilityType],
    queryFn: () => api.get('/utilities/bills', {
      params: {
        property_id: selectedProperty !== 'all' ? selectedProperty : undefined,
        utility_type: selectedUtilityType !== 'all' ? selectedUtilityType : undefined,
      },
    }).then(res => res.data),
  });

  // Fetch utility summary
  const { data: summary } = useQuery({
    queryKey: ['utility-summary', selectedProperty],
    queryFn: () => api.get('/utilities/summary', {
      params: { property_id: selectedProperty !== 'all' ? selectedProperty : undefined },
    }).then(res => res.data),
  });

  // Fetch submeters needing reading
  const { data: submetersNeedingReading } = useQuery({
    queryKey: ['submeters-needing-reading', selectedProperty],
    queryFn: () => selectedProperty !== 'all'
      ? api.get('/utilities/submeters/needs-reading', { params: { property_id: selectedProperty } }).then(res => res.data)
      : Promise.resolve([]),
    enabled: selectedProperty !== 'all',
  });

  // Allocate bill mutation
  const allocateMutation = useMutation({
    mutationFn: (billId: string) => api.post(`/utilities/bills/${billId}/allocate`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utility-bills'] });
      setShowAllocationModal(false);
    },
  });

  // Post charges mutation
  const postChargesMutation = useMutation({
    mutationFn: (billId: string) => api.post(`/utilities/bills/${billId}/post`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utility-bills'] });
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount || 0);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_allocation':
        return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">Pending Allocation</span>;
      case 'allocated':
        return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">Allocated</span>;
      case 'posted':
        return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Posted</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-cyan-600 to-teal-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">Utility Billing</h1>
              <p className="mt-1 text-cyan-100">RUBS management and allocation</p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition">
                <Download size={18} />
                Export
              </button>
              <button
                onClick={() => setShowEntryModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg text-cyan-600 hover:bg-cyan-50 transition"
              >
                <Plus size={18} />
                Enter Bill
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
                <DollarSign className="text-cyan-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Billed (MTD)</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatCurrency(summary?.total_billed || 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-green-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Recovery Rate</p>
                <p className="text-xl font-bold text-gray-900">
                  {summary?.recovery_rate || 0}%
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Clock className="text-yellow-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Pending Allocation</p>
                <p className="text-xl font-bold text-gray-900">
                  {bills?.filter(b => b.status === 'pending_allocation').length || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Gauge className="text-purple-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Submeters Due</p>
                <p className="text-xl font-bold text-gray-900">
                  {submetersNeedingReading?.length || 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <select
              value={selectedProperty}
              onChange={(e) => setSelectedProperty(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-cyan-500"
            >
              <option value="all">All Properties</option>
              {properties?.map((p: any) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <select
              value={selectedUtilityType}
              onChange={(e) => setSelectedUtilityType(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-cyan-500"
            >
              <option value="all">All Utility Types</option>
              <option value="electric">Electric</option>
              <option value="gas">Gas</option>
              <option value="water">Water</option>
              <option value="sewer">Sewer</option>
              <option value="trash">Trash</option>
              <option value="internet">Internet</option>
            </select>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex gap-8">
            {[
              { id: 'bills', label: 'Utility Bills' },
              { id: 'allocations', label: 'Allocations' },
              { id: 'submeters', label: 'Submeters' },
              { id: 'accounts', label: 'Utility Accounts' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`pb-4 text-sm font-medium border-b-2 transition ${
                  activeTab === tab.id
                    ? 'border-cyan-600 text-cyan-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Bills Tab */}
        {activeTab === 'bills' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Property</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Usage</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {billsLoading ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                        Loading bills...
                      </td>
                    </tr>
                  ) : bills?.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                        No bills found
                      </td>
                    </tr>
                  ) : (
                    bills?.map((bill) => {
                      const UtilityIcon = UTILITY_ICONS[bill.utility_type] || Zap;
                      const colorClass = UTILITY_COLORS[bill.utility_type] || 'text-gray-500 bg-gray-100';

                      return (
                        <tr key={bill.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorClass.split(' ')[1]}`}>
                                <UtilityIcon className={colorClass.split(' ')[0]} size={16} />
                              </div>
                              <span className="font-medium capitalize">{bill.utility_type}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-600">{bill.property_name}</td>
                          <td className="px-6 py-4 text-gray-600">
                            {format(new Date(bill.billing_period_start), 'MMM d')} -{' '}
                            {format(new Date(bill.billing_period_end), 'MMM d, yyyy')}
                          </td>
                          <td className="px-6 py-4 text-right font-medium">
                            {formatCurrency(bill.total_amount)}
                          </td>
                          <td className="px-6 py-4 text-right text-gray-600">
                            {bill.total_usage?.toLocaleString()} {bill.usage_unit}
                          </td>
                          <td className="px-6 py-4">{getStatusBadge(bill.status)}</td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {bill.status === 'pending_allocation' && (
                                <button
                                  onClick={() => {
                                    setSelectedBill(bill);
                                    setShowAllocationModal(true);
                                  }}
                                  className="px-3 py-1.5 text-sm text-cyan-600 hover:bg-cyan-50 rounded-lg"
                                >
                                  Allocate
                                </button>
                              )}
                              {bill.status === 'allocated' && (
                                <button
                                  onClick={() => postChargesMutation.mutate(bill.id)}
                                  className="px-3 py-1.5 text-sm text-green-600 hover:bg-green-50 rounded-lg"
                                >
                                  Post Charges
                                </button>
                              )}
                              <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                                <ChevronRight size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Submeters Tab */}
        {activeTab === 'submeters' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Needs Reading */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Needs Reading</h3>
                <span className="px-2.5 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm">
                  {submetersNeedingReading?.length || 0} units
                </span>
              </div>
              {selectedProperty === 'all' ? (
                <p className="text-gray-500 text-center py-8">
                  Select a property to view submeters
                </p>
              ) : submetersNeedingReading?.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  All submeters are up to date
                </p>
              ) : (
                <div className="space-y-3">
                  {submetersNeedingReading?.slice(0, 10).map((unit: any) => (
                    <div
                      key={unit.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-gray-900">Unit {unit.unit_number}</p>
                        <p className="text-sm text-gray-500">
                          Last read: {unit.last_reading_date
                            ? format(new Date(unit.last_reading_date), 'MMM d')
                            : 'Never'}
                        </p>
                      </div>
                      <button className="px-3 py-1.5 text-sm text-cyan-600 hover:bg-cyan-100 rounded-lg">
                        Record
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Readings */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Recent Readings</h3>
              <p className="text-gray-500 text-center py-8">
                No recent readings
              </p>
            </div>
          </div>
        )}

        {/* Accounts Tab */}
        {activeTab === 'accounts' && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-900">Utility Accounts</h3>
              <button className="flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700">
                <Plus size={18} />
                Add Account
              </button>
            </div>
            <p className="text-gray-500 text-center py-12">
              Select a property to manage utility accounts
            </p>
          </div>
        )}

        {/* Allocations Tab */}
        {activeTab === 'allocations' && (
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Allocation History</h3>
            <p className="text-gray-500 text-center py-12">
              No allocations to display
            </p>
          </div>
        )}
      </div>

      {/* Allocation Modal */}
      {showAllocationModal && selectedBill && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Allocate Utility Bill</h2>
              <p className="text-gray-500 mt-1">
                {selectedBill.property_name} - {selectedBill.utility_type}
              </p>
            </div>
            <div className="p-6">
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Total Amount</span>
                  <span className="font-semibold">{formatCurrency(selectedBill.total_amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Period</span>
                  <span>
                    {format(new Date(selectedBill.billing_period_start), 'MMM d')} -{' '}
                    {format(new Date(selectedBill.billing_period_end), 'MMM d')}
                  </span>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-4">
                This will calculate each tenant's share based on the configured allocation method
                and create pending charges for each unit.
              </p>

              <div className="flex gap-4">
                <button
                  onClick={() => setShowAllocationModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => allocateMutation.mutate(selectedBill.id)}
                  disabled={allocateMutation.isPending}
                  className="flex-1 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 disabled:opacity-50"
                >
                  {allocateMutation.isPending ? 'Processing...' : 'Calculate Allocations'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
