// Property Tax Tracker Component
// src/features/finance/PropertyTaxTracker.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  DollarSign,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  Eye,
  Edit,
  FileText,
  Loader2,
  ChevronRight,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  Calculator,
  MapPin,
  Home,
  BarChart3,
  RefreshCw,
  ExternalLink,
  Bell,
  History
} from 'lucide-react';
import { format, parseISO, addDays, differenceInDays, addYears } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface PropertyTax {
  id: string;
  property_id: string;
  property_name: string;
  property_address: string;
  parcel_number: string;
  tax_year: number;
  assessed_value: number;
  land_value: number;
  improvement_value: number;
  exemptions: TaxExemption[];
  taxable_value: number;
  tax_rate: number;
  annual_tax: number;
  installments: TaxInstallment[];
  status: 'current' | 'pending' | 'delinquent' | 'paid';
  appeal_status?: 'none' | 'pending' | 'approved' | 'denied';
  appeal_deadline?: string;
  notes?: string;
  documents: TaxDocument[];
  created_at: string;
  updated_at: string;
}

interface TaxInstallment {
  id: string;
  installment_number: number;
  amount: number;
  due_date: string;
  paid_date?: string;
  paid_amount?: number;
  status: 'upcoming' | 'due' | 'paid' | 'overdue';
  penalty_amount?: number;
  confirmation_number?: string;
}

interface TaxExemption {
  id: string;
  type: 'homestead' | 'senior' | 'veteran' | 'disability' | 'agricultural' | 'historic' | 'other';
  amount: number;
  percentage?: number;
  expiration_date?: string;
}

interface TaxDocument {
  id: string;
  type: 'assessment' | 'bill' | 'receipt' | 'appeal' | 'exemption' | 'other';
  name: string;
  url: string;
  year: number;
  uploaded_at: string;
}

interface TaxSummary {
  total_annual_taxes: number;
  total_assessed_value: number;
  total_pending: number;
  total_overdue: number;
  properties_count: number;
  upcoming_payments: number;
  upcoming_payment_amount: number;
  avg_tax_rate: number;
}

interface TaxHistoryItem {
  year: number;
  assessed_value: number;
  annual_tax: number;
  tax_rate: number;
}

const taxApi = {
  getTaxes: async (year?: number): Promise<PropertyTax[]> => {
    const response = await apiClient.get('/property-taxes', { params: { year } });
    return response.data;
  },
  getTax: async (id: string): Promise<PropertyTax> => {
    const response = await apiClient.get(`/property-taxes/${id}`);
    return response.data;
  },
  createTax: async (data: Partial<PropertyTax>): Promise<PropertyTax> => {
    const response = await apiClient.post('/property-taxes', data);
    return response.data;
  },
  updateTax: async (id: string, data: Partial<PropertyTax>): Promise<PropertyTax> => {
    const response = await apiClient.patch(`/property-taxes/${id}`, data);
    return response.data;
  },
  recordPayment: async (id: string, installmentId: string, data: { amount: number; paid_date: string; confirmation_number?: string }): Promise<void> => {
    await apiClient.post(`/property-taxes/${id}/installments/${installmentId}/pay`, data);
  },
  getSummary: async (year?: number): Promise<TaxSummary> => {
    const response = await apiClient.get('/property-taxes/summary', { params: { year } });
    return response.data;
  },
  getHistory: async (propertyId: string): Promise<TaxHistoryItem[]> => {
    const response = await apiClient.get(`/property-taxes/history/${propertyId}`);
    return response.data;
  },
  fileAppeal: async (id: string, data: { reason: string; proposed_value: number }): Promise<void> => {
    await apiClient.post(`/property-taxes/${id}/appeal`, data);
  },
  exportReport: async (year: number): Promise<Blob> => {
    const response = await apiClient.get('/property-taxes/export', {
      params: { year },
      responseType: 'blob'
    });
    return response.data;
  }
};

const statusConfig = {
  current: { label: 'Current', color: 'bg-emerald-100 text-emerald-700' },
  pending: { label: 'Payment Due', color: 'bg-amber-100 text-amber-700' },
  delinquent: { label: 'Delinquent', color: 'bg-red-100 text-red-700' },
  paid: { label: 'Paid', color: 'bg-blue-100 text-blue-700' }
};

const installmentStatusConfig = {
  upcoming: { label: 'Upcoming', color: 'bg-gray-100 text-gray-600' },
  due: { label: 'Due', color: 'bg-amber-100 text-amber-700' },
  paid: { label: 'Paid', color: 'bg-emerald-100 text-emerald-700' },
  overdue: { label: 'Overdue', color: 'bg-red-100 text-red-700' }
};

const exemptionTypes = {
  homestead: { label: 'Homestead', color: 'bg-blue-100 text-blue-700' },
  senior: { label: 'Senior', color: 'bg-violet-100 text-violet-700' },
  veteran: { label: 'Veteran', color: 'bg-emerald-100 text-emerald-700' },
  disability: { label: 'Disability', color: 'bg-cyan-100 text-cyan-700' },
  agricultural: { label: 'Agricultural', color: 'bg-green-100 text-green-700' },
  historic: { label: 'Historic', color: 'bg-amber-100 text-amber-700' },
  other: { label: 'Other', color: 'bg-gray-100 text-gray-700' }
};

export const PropertyTaxTracker: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [taxes, setTaxes] = useState<PropertyTax[]>([]);
  const [summary, setSummary] = useState<TaxSummary | null>(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTax, setSelectedTax] = useState<PropertyTax | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInstallment, setSelectedInstallment] = useState<TaxInstallment | null>(null);

  useEffect(() => {
    loadData();
  }, [selectedYear]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [taxesData, summaryData] = await Promise.all([
        taxApi.getTaxes(selectedYear),
        taxApi.getSummary(selectedYear)
      ]);
      setTaxes(taxesData);
      setSummary(summaryData);
    } catch (error) {
      showToast('Failed to load tax data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const blob = await taxApi.exportReport(selectedYear);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `property-taxes-${selectedYear}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Report exported', 'success');
    } catch (error) {
      showToast('Failed to export report', 'error');
    }
  };

  const filteredTaxes = useMemo(() => {
    return taxes.filter(tax => {
      if (statusFilter !== 'all' && tax.status !== statusFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          tax.property_name.toLowerCase().includes(query) ||
          tax.property_address.toLowerCase().includes(query) ||
          tax.parcel_number.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [taxes, statusFilter, searchQuery]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Get upcoming payments across all properties
  const upcomingPayments = useMemo(() => {
    const payments: { tax: PropertyTax; installment: TaxInstallment }[] = [];
    taxes.forEach(tax => {
      tax.installments.forEach(inst => {
        if (inst.status === 'due' || inst.status === 'upcoming') {
          payments.push({ tax, installment: inst });
        }
      });
    });
    return payments.sort((a, b) => 
      new Date(a.installment.due_date).getTime() - new Date(b.installment.due_date).getTime()
    ).slice(0, 5);
  }, [taxes]);

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  if (loading && !summary) {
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
          <h1 className="text-2xl font-bold text-gray-900">Property Tax Tracker</h1>
          <p className="text-gray-500 mt-1">Monitor property taxes and assessments</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <button
            onClick={handleExport}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Download size={18} />
            Export
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Plus size={18} />
            Add Property
          </button>
        </div>
      </div>

      {/* Alerts */}
      {summary && summary.total_overdue > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="text-red-500" size={24} />
              <div>
                <p className="font-medium text-red-800">Delinquent Taxes</p>
                <p className="text-sm text-red-600">
                  {formatCurrency(summary.total_overdue)} in overdue payments
                </p>
              </div>
            </div>
            <button
              onClick={() => setStatusFilter('delinquent')}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              View Delinquent
            </button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Annual Taxes</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.total_annual_taxes)}</p>
                <p className="text-xs text-gray-400">{summary.properties_count} properties</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <DollarSign className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Assessed Value</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(summary.total_assessed_value)}</p>
                <p className="text-xs text-gray-400">total portfolio</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <Building2 className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Upcoming</p>
                <p className="text-2xl font-bold text-amber-600">{summary.upcoming_payments}</p>
                <p className="text-xs text-gray-400">{formatCurrency(summary.upcoming_payment_amount)}</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <Clock className="text-amber-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Overdue</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(summary.total_overdue)}</p>
                <p className="text-xs text-gray-400">penalties may apply</p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <AlertTriangle className="text-red-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg Tax Rate</p>
                <p className="text-2xl font-bold text-gray-900">{(summary.avg_tax_rate * 100).toFixed(2)}%</p>
                <p className="text-xs text-gray-400">effective rate</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-xl">
                <Calculator className="text-gray-600" size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upcoming Payments */}
      {upcomingPayments.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Bell className="text-amber-500" size={20} />
            Upcoming Payments
          </h3>
          <div className="space-y-3">
            {upcomingPayments.map(({ tax, installment }) => {
              const daysUntilDue = differenceInDays(parseISO(installment.due_date), new Date());
              const isUrgent = daysUntilDue <= 14;
              
              return (
                <div
                  key={`${tax.id}-${installment.id}`}
                  className={`p-4 rounded-lg border ${
                    isUrgent ? 'border-amber-200 bg-amber-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{tax.property_name}</p>
                      <p className="text-sm text-gray-500">
                        Installment {installment.installment_number} • {tax.parcel_number}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">{formatCurrency(installment.amount)}</p>
                      <p className={`text-sm ${isUrgent ? 'text-amber-600 font-medium' : 'text-gray-500'}`}>
                        Due {format(parseISO(installment.due_date), 'MMM d, yyyy')}
                        {daysUntilDue >= 0 && ` (${daysUntilDue} days)`}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedTax(tax);
                        setSelectedInstallment(installment);
                        setShowPaymentModal(true);
                      }}
                      className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
                    >
                      Pay Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search properties, parcels..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex items-center gap-2">
            {['all', 'current', 'pending', 'delinquent', 'paid'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 text-sm rounded-lg transition ${
                  statusFilter === status
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'All' : statusConfig[status as keyof typeof statusConfig]?.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Properties Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Parcel #</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Assessed Value</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Annual Tax</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Tax Rate</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Installments</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredTaxes.map(tax => {
              const status = statusConfig[tax.status];
              const paidInstallments = tax.installments.filter(i => i.status === 'paid').length;

              return (
                <tr key={tax.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-violet-100 rounded-lg">
                        <Building2 className="text-violet-600" size={20} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{tax.property_name}</p>
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                          <MapPin size={12} />
                          {tax.property_address}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-gray-900 font-mono text-sm">{tax.parcel_number}</p>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <p className="font-semibold text-gray-900">{formatCurrency(tax.assessed_value)}</p>
                    {tax.exemptions.length > 0 && (
                      <p className="text-xs text-emerald-600">
                        {tax.exemptions.length} exemption{tax.exemptions.length > 1 ? 's' : ''}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <p className="font-semibold text-gray-900">{formatCurrency(tax.annual_tax)}</p>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <p className="text-gray-600">{(tax.tax_rate * 100).toFixed(3)}%</p>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      {tax.installments.map((inst, i) => (
                        <div
                          key={inst.id}
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                            inst.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                            inst.status === 'overdue' ? 'bg-red-100 text-red-700' :
                            inst.status === 'due' ? 'bg-amber-100 text-amber-700' :
                            'bg-gray-100 text-gray-500'
                          }`}
                          title={`Installment ${i + 1}: ${inst.status}`}
                        >
                          {i + 1}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {paidInstallments}/{tax.installments.length} paid
                    </p>
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge className={status.color}>{status.label}</Badge>
                    {tax.appeal_status === 'pending' && (
                      <p className="text-xs text-violet-600 mt-1">Appeal pending</p>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setSelectedTax(tax)}
                        className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredTaxes.length === 0 && (
          <div className="text-center py-12">
            <Building2 className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Properties Found</h3>
            <p className="text-gray-500 mt-1">Add your first property to track taxes</p>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <CreateTaxModal
          year={selectedYear}
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Payment Modal */}
      {showPaymentModal && selectedTax && selectedInstallment && (
        <RecordPaymentModal
          tax={selectedTax}
          installment={selectedInstallment}
          onClose={() => {
            setShowPaymentModal(false);
            setSelectedInstallment(null);
          }}
          onPaid={() => {
            setShowPaymentModal(false);
            setSelectedInstallment(null);
            loadData();
          }}
        />
      )}

      {/* Detail Modal */}
      {selectedTax && !showPaymentModal && (
        <TaxDetailModal
          tax={selectedTax}
          onClose={() => setSelectedTax(null)}
          onPayInstallment={(installment) => {
            setSelectedInstallment(installment);
            setShowPaymentModal(true);
          }}
          onUpdated={loadData}
        />
      )}
    </div>
  );
};

// Create Tax Modal
interface CreateTaxModalProps {
  year: number;
  onClose: () => void;
  onCreated: () => void;
}

const CreateTaxModal: React.FC<CreateTaxModalProps> = ({ year, onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    property_id: '',
    parcel_number: '',
    assessed_value: '',
    land_value: '',
    improvement_value: '',
    tax_rate: '',
    installment_count: '2',
    first_due_date: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      const assessedValue = parseFloat(formData.assessed_value);
      const taxRate = parseFloat(formData.tax_rate) / 100;
      const annualTax = assessedValue * taxRate;
      const installmentCount = parseInt(formData.installment_count);
      
      await taxApi.createTax({
        property_id: formData.property_id,
        parcel_number: formData.parcel_number,
        tax_year: year,
        assessed_value: assessedValue,
        land_value: parseFloat(formData.land_value),
        improvement_value: parseFloat(formData.improvement_value),
        tax_rate: taxRate,
        annual_tax: annualTax,
        taxable_value: assessedValue
      });
      showToast('Property tax added', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to add property tax', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={`Add Property Tax (${year})`} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Property *
          </label>
          <select
            value={formData.property_id}
            onChange={(e) => setFormData(prev => ({ ...prev, property_id: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Select property...</option>
            <option value="1">Sunset Apartments - 123 Main St</option>
            <option value="2">Downtown Plaza - 456 Oak Ave</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Parcel Number *
          </label>
          <input
            type="text"
            value={formData.parcel_number}
            onChange={(e) => setFormData(prev => ({ ...prev, parcel_number: e.target.value }))}
            required
            placeholder="e.g., 123-456-789"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assessed Value *
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.assessed_value}
                onChange={(e) => setFormData(prev => ({ ...prev, assessed_value: e.target.value }))}
                required
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Land Value
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.land_value}
                onChange={(e) => setFormData(prev => ({ ...prev, land_value: e.target.value }))}
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Improvement Value
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.improvement_value}
                onChange={(e) => setFormData(prev => ({ ...prev, improvement_value: e.target.value }))}
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tax Rate (%) *
            </label>
            <input
              type="number"
              value={formData.tax_rate}
              onChange={(e) => setFormData(prev => ({ ...prev, tax_rate: e.target.value }))}
              required
              step="0.001"
              placeholder="e.g., 1.25"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Installments
            </label>
            <select
              value={formData.installment_count}
              onChange={(e) => setFormData(prev => ({ ...prev, installment_count: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="1">1 (Annual)</option>
              <option value="2">2 (Semi-Annual)</option>
              <option value="4">4 (Quarterly)</option>
            </select>
          </div>
        </div>

        {formData.assessed_value && formData.tax_rate && (
          <div className="p-4 bg-violet-50 rounded-lg">
            <p className="text-sm text-violet-600">Estimated Annual Tax</p>
            <p className="text-2xl font-bold text-violet-700">
              {new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD'
              }).format(parseFloat(formData.assessed_value) * (parseFloat(formData.tax_rate) / 100))}
            </p>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Add Property
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Record Payment Modal
interface RecordPaymentModalProps {
  tax: PropertyTax;
  installment: TaxInstallment;
  onClose: () => void;
  onPaid: () => void;
}

const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({ tax, installment, onClose, onPaid }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    amount: installment.amount.toString(),
    paid_date: format(new Date(), 'yyyy-MM-dd'),
    confirmation_number: ''
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await taxApi.recordPayment(tax.id, installment.id, {
        amount: parseFloat(formData.amount),
        paid_date: formData.paid_date,
        confirmation_number: formData.confirmation_number || undefined
      });
      showToast('Payment recorded', 'success');
      onPaid();
    } catch (error) {
      showToast('Failed to record payment', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Record Tax Payment" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-500">Property</p>
          <p className="font-semibold text-gray-900">{tax.property_name}</p>
          <p className="text-sm text-gray-500 mt-2">Installment {installment.installment_number}</p>
          <p className="text-xl font-bold text-gray-900">{formatCurrency(installment.amount)}</p>
          <p className="text-sm text-gray-500">Due: {format(parseISO(installment.due_date), 'MMM d, yyyy')}</p>
        </div>

        {installment.penalty_amount && installment.penalty_amount > 0 && (
          <div className="p-3 bg-red-50 rounded-lg">
            <p className="text-sm text-red-600">Late penalty: {formatCurrency(installment.penalty_amount)}</p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount Paid *
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
              required
              step="0.01"
              className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Date *
          </label>
          <input
            type="date"
            value={formData.paid_date}
            onChange={(e) => setFormData(prev => ({ ...prev, paid_date: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Confirmation Number
          </label>
          <input
            type="text"
            value={formData.confirmation_number}
            onChange={(e) => setFormData(prev => ({ ...prev, confirmation_number: e.target.value }))}
            placeholder="Transaction or check number"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Record Payment
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Tax Detail Modal
interface TaxDetailModalProps {
  tax: PropertyTax;
  onClose: () => void;
  onPayInstallment: (installment: TaxInstallment) => void;
  onUpdated: () => void;
}

const TaxDetailModal: React.FC<TaxDetailModalProps> = ({ tax, onClose, onPayInstallment, onUpdated }) => {
  const [history, setHistory] = useState<TaxHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    loadHistory();
  }, [tax.property_id]);

  const loadHistory = async () => {
    try {
      const data = await taxApi.getHistory(tax.property_id);
      setHistory(data);
    } catch (error) {
      console.error('Failed to load history');
    } finally {
      setLoadingHistory(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const status = statusConfig[tax.status];
  const totalExemptions = tax.exemptions.reduce((sum, e) => sum + e.amount, 0);

  return (
    <Modal isOpen={true} onClose={onClose} title="Property Tax Details" size="lg">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">{tax.property_name}</h3>
              <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                <MapPin size={14} />
                {tax.property_address}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Parcel: <span className="font-mono">{tax.parcel_number}</span>
              </p>
            </div>
            <Badge className={status.color}>{status.label}</Badge>
          </div>
        </div>

        {/* Value Breakdown */}
        <div className="grid grid-cols-4 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg text-center">
            <p className="text-sm text-blue-600">Assessed Value</p>
            <p className="text-xl font-bold text-blue-700">{formatCurrency(tax.assessed_value)}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-sm text-gray-600">Land Value</p>
            <p className="text-xl font-bold text-gray-700">{formatCurrency(tax.land_value)}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-sm text-gray-600">Improvements</p>
            <p className="text-xl font-bold text-gray-700">{formatCurrency(tax.improvement_value)}</p>
          </div>
          <div className="p-4 bg-violet-50 rounded-lg text-center">
            <p className="text-sm text-violet-600">Annual Tax</p>
            <p className="text-xl font-bold text-violet-700">{formatCurrency(tax.annual_tax)}</p>
          </div>
        </div>

        {/* Exemptions */}
        {tax.exemptions.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Exemptions</h4>
            <div className="space-y-2">
              {tax.exemptions.map(exemption => (
                <div key={exemption.id} className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                  <Badge className={exemptionTypes[exemption.type]?.color}>
                    {exemptionTypes[exemption.type]?.label}
                  </Badge>
                  <span className="font-medium text-emerald-700">-{formatCurrency(exemption.amount)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 font-medium">
                <span className="text-gray-700">Total Exemptions</span>
                <span className="text-emerald-600">-{formatCurrency(totalExemptions)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Installments */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Payment Schedule</h4>
          <div className="space-y-2">
            {tax.installments.map(installment => {
              const instStatus = installmentStatusConfig[installment.status];
              return (
                <div
                  key={installment.id}
                  className={`p-4 rounded-lg border ${
                    installment.status === 'overdue' ? 'border-red-200 bg-red-50' :
                    installment.status === 'due' ? 'border-amber-200 bg-amber-50' :
                    'border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">Installment {installment.installment_number}</p>
                      <p className="text-sm text-gray-500">
                        Due: {format(parseISO(installment.due_date), 'MMMM d, yyyy')}
                      </p>
                      {installment.paid_date && (
                        <p className="text-sm text-emerald-600">
                          Paid: {format(parseISO(installment.paid_date), 'MMM d, yyyy')}
                          {installment.confirmation_number && ` • #${installment.confirmation_number}`}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-bold text-gray-900">{formatCurrency(installment.amount)}</p>
                        <Badge className={instStatus.color}>{instStatus.label}</Badge>
                      </div>
                      {['upcoming', 'due', 'overdue'].includes(installment.status) && (
                        <button
                          onClick={() => onPayInstallment(installment)}
                          className="px-3 py-1.5 bg-violet-600 text-white text-sm rounded-lg hover:bg-violet-700"
                        >
                          Pay
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tax History */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <History size={18} />
            Tax History
          </h4>
          {loadingHistory ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="animate-spin text-violet-600" size={24} />
            </div>
          ) : history.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-gray-500">Year</th>
                    <th className="px-3 py-2 text-right text-gray-500">Assessed Value</th>
                    <th className="px-3 py-2 text-right text-gray-500">Tax Rate</th>
                    <th className="px-3 py-2 text-right text-gray-500">Annual Tax</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {history.map((item, i) => (
                    <tr key={item.year}>
                      <td className="px-3 py-2 font-medium">{item.year}</td>
                      <td className="px-3 py-2 text-right">
                        {formatCurrency(item.assessed_value)}
                        {i < history.length - 1 && (
                          <span className={`ml-2 text-xs ${
                            item.assessed_value > history[i + 1].assessed_value
                              ? 'text-red-500' : 'text-emerald-500'
                          }`}>
                            {item.assessed_value > history[i + 1].assessed_value ? '↑' : '↓'}
                            {Math.abs(((item.assessed_value - history[i + 1].assessed_value) / history[i + 1].assessed_value) * 100).toFixed(1)}%
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right">{(item.tax_rate * 100).toFixed(3)}%</td>
                      <td className="px-3 py-2 text-right font-medium">{formatCurrency(item.annual_tax)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">No historical data available</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default PropertyTaxTracker;
