// Tenant Ledger Component
// src/features/finance/TenantLedger.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Receipt,
  Search,
  Filter,
  Download,
  Plus,
  Calendar,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  TrendingDown,
  FileText,
  Printer,
  Mail,
  Clock,
  CheckCircle,
  AlertTriangle,
  Loader2,
  ChevronDown,
  ChevronRight,
  Eye,
  Edit,
  Trash2,
  CreditCard,
  Building,
  User,
  MoreVertical
} from 'lucide-react';
import { format, parseISO, startOfMonth, endOfMonth, subMonths, isWithinInterval } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Tenant {
  id: string;
  name: string;
  email: string;
  phone?: string;
  property_id: string;
  property_name: string;
  unit_number: string;
  lease_start: string;
  lease_end: string;
  monthly_rent: number;
  security_deposit: number;
}

interface LedgerEntry {
  id: string;
  tenant_id: string;
  date: string;
  type: 'charge' | 'payment' | 'credit' | 'refund' | 'adjustment';
  category: LedgerCategory;
  description: string;
  amount: number;
  balance_after: number;
  payment_method?: string;
  reference_number?: string;
  notes?: string;
  created_by: string;
  created_at: string;
}

type LedgerCategory = 
  | 'rent' | 'late_fee' | 'security_deposit' | 'pet_deposit' | 'pet_rent'
  | 'parking' | 'storage' | 'utilities' | 'maintenance' | 'cleaning'
  | 'application_fee' | 'move_in_fee' | 'move_out_fee' | 'nsf_fee'
  | 'legal_fee' | 'other_charge' | 'payment' | 'credit' | 'refund';

interface LedgerSummary {
  total_charges: number;
  total_payments: number;
  total_credits: number;
  current_balance: number;
  last_payment_date?: string;
  last_payment_amount?: number;
  days_delinquent: number;
  prepaid_amount: number;
}

interface RecurringCharge {
  id: string;
  tenant_id: string;
  category: LedgerCategory;
  description: string;
  amount: number;
  frequency: 'monthly' | 'weekly' | 'quarterly' | 'annual';
  start_date: string;
  end_date?: string;
  next_charge_date: string;
  is_active: boolean;
}

const ledgerApi = {
  getTenants: async (): Promise<Tenant[]> => {
    const response = await apiClient.get('/tenants');
    return response.data;
  },
  getTenant: async (id: string): Promise<Tenant> => {
    const response = await apiClient.get(`/tenants/${id}`);
    return response.data;
  },
  getLedgerEntries: async (tenantId: string, startDate?: string, endDate?: string): Promise<LedgerEntry[]> => {
    const response = await apiClient.get(`/ledger/${tenantId}/entries`, {
      params: { start_date: startDate, end_date: endDate }
    });
    return response.data;
  },
  addCharge: async (tenantId: string, charge: Partial<LedgerEntry>): Promise<LedgerEntry> => {
    const response = await apiClient.post(`/ledger/${tenantId}/charges`, charge);
    return response.data;
  },
  addPayment: async (tenantId: string, payment: Partial<LedgerEntry>): Promise<LedgerEntry> => {
    const response = await apiClient.post(`/ledger/${tenantId}/payments`, payment);
    return response.data;
  },
  addCredit: async (tenantId: string, credit: Partial<LedgerEntry>): Promise<LedgerEntry> => {
    const response = await apiClient.post(`/ledger/${tenantId}/credits`, credit);
    return response.data;
  },
  voidEntry: async (entryId: string, reason: string): Promise<void> => {
    await apiClient.post(`/ledger/entries/${entryId}/void`, { reason });
  },
  getLedgerSummary: async (tenantId: string): Promise<LedgerSummary> => {
    const response = await apiClient.get(`/ledger/${tenantId}/summary`);
    return response.data;
  },
  getRecurringCharges: async (tenantId: string): Promise<RecurringCharge[]> => {
    const response = await apiClient.get(`/ledger/${tenantId}/recurring`);
    return response.data;
  },
  exportStatement: async (tenantId: string, startDate: string, endDate: string): Promise<Blob> => {
    const response = await apiClient.get(`/ledger/${tenantId}/export`, {
      params: { start_date: startDate, end_date: endDate },
      responseType: 'blob'
    });
    return response.data;
  },
  sendStatement: async (tenantId: string, startDate: string, endDate: string): Promise<void> => {
    await apiClient.post(`/ledger/${tenantId}/send-statement`, {
      start_date: startDate,
      end_date: endDate
    });
  }
};

const categoryConfig: Record<LedgerCategory, { label: string; type: 'charge' | 'payment' | 'credit' }> = {
  rent: { label: 'Rent', type: 'charge' },
  late_fee: { label: 'Late Fee', type: 'charge' },
  security_deposit: { label: 'Security Deposit', type: 'charge' },
  pet_deposit: { label: 'Pet Deposit', type: 'charge' },
  pet_rent: { label: 'Pet Rent', type: 'charge' },
  parking: { label: 'Parking', type: 'charge' },
  storage: { label: 'Storage', type: 'charge' },
  utilities: { label: 'Utilities', type: 'charge' },
  maintenance: { label: 'Maintenance', type: 'charge' },
  cleaning: { label: 'Cleaning', type: 'charge' },
  application_fee: { label: 'Application Fee', type: 'charge' },
  move_in_fee: { label: 'Move-In Fee', type: 'charge' },
  move_out_fee: { label: 'Move-Out Fee', type: 'charge' },
  nsf_fee: { label: 'NSF Fee', type: 'charge' },
  legal_fee: { label: 'Legal Fee', type: 'charge' },
  other_charge: { label: 'Other Charge', type: 'charge' },
  payment: { label: 'Payment', type: 'payment' },
  credit: { label: 'Credit', type: 'credit' },
  refund: { label: 'Refund', type: 'payment' }
};

const typeColorConfig = {
  charge: { bg: 'bg-red-50', text: 'text-red-600', badge: 'bg-red-100 text-red-700' },
  payment: { bg: 'bg-emerald-50', text: 'text-emerald-600', badge: 'bg-emerald-100 text-emerald-700' },
  credit: { bg: 'bg-blue-50', text: 'text-blue-600', badge: 'bg-blue-100 text-blue-700' },
  refund: { bg: 'bg-amber-50', text: 'text-amber-600', badge: 'bg-amber-100 text-amber-700' },
  adjustment: { bg: 'bg-violet-50', text: 'text-violet-600', badge: 'bg-violet-100 text-violet-700' }
};

export const TenantLedger: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [summary, setSummary] = useState<LedgerSummary | null>(null);
  const [recurringCharges, setRecurringCharges] = useState<RecurringCharge[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState({
    start: format(subMonths(new Date(), 6), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd')
  });
  const [showChargeModal, setShowChargeModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showCreditModal, setShowCreditModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'ledger' | 'recurring'>('ledger');

  useEffect(() => {
    loadTenants();
  }, []);

  useEffect(() => {
    if (selectedTenant) {
      loadLedgerData();
    }
  }, [selectedTenant, dateRange]);

  const loadTenants = async () => {
    try {
      setLoading(true);
      const tenantsData = await ledgerApi.getTenants();
      setTenants(tenantsData);
      if (tenantsData.length > 0) {
        setSelectedTenant(tenantsData[0]);
      }
    } catch (error) {
      showToast('Failed to load tenants', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadLedgerData = async () => {
    if (!selectedTenant) return;
    
    try {
      setLoading(true);
      const [entries, summaryData, recurring] = await Promise.all([
        ledgerApi.getLedgerEntries(selectedTenant.id, dateRange.start, dateRange.end),
        ledgerApi.getLedgerSummary(selectedTenant.id),
        ledgerApi.getRecurringCharges(selectedTenant.id)
      ]);
      setLedgerEntries(entries);
      setSummary(summaryData);
      setRecurringCharges(recurring);
    } catch (error) {
      showToast('Failed to load ledger data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    if (!selectedTenant) return;
    
    try {
      const blob = await ledgerApi.exportStatement(
        selectedTenant.id,
        dateRange.start,
        dateRange.end
      );
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `statement-${selectedTenant.name.replace(' ', '-')}-${format(new Date(), 'yyyy-MM-dd')}.pdf`;
      a.click();
      showToast('Statement exported', 'success');
    } catch (error) {
      showToast('Failed to export statement', 'error');
    }
  };

  const handleSendStatement = async () => {
    if (!selectedTenant) return;
    
    try {
      await ledgerApi.sendStatement(selectedTenant.id, dateRange.start, dateRange.end);
      showToast('Statement sent to tenant', 'success');
    } catch (error) {
      showToast('Failed to send statement', 'error');
    }
  };

  const filteredTenants = useMemo(() => {
    if (!searchQuery) return tenants;
    const query = searchQuery.toLowerCase();
    return tenants.filter(t =>
      t.name.toLowerCase().includes(query) ||
      t.property_name.toLowerCase().includes(query) ||
      t.unit_number.toLowerCase().includes(query)
    );
  }, [tenants, searchQuery]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading && tenants.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-120px)]">
      {/* Tenant List Sidebar */}
      <div className="w-80 border-r bg-white flex flex-col">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-gray-900 mb-3">Tenants</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search tenants..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {filteredTenants.map(tenant => (
            <button
              key={tenant.id}
              onClick={() => setSelectedTenant(tenant)}
              className={`w-full p-4 text-left border-b hover:bg-gray-50 transition ${
                selectedTenant?.id === tenant.id ? 'bg-violet-50 border-l-4 border-l-violet-500' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <p className="font-medium text-gray-900">{tenant.name}</p>
                {summary && selectedTenant?.id === tenant.id && summary.current_balance > 0 && (
                  <Badge className="bg-red-100 text-red-700 text-xs">
                    ${summary.current_balance.toLocaleString()}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-gray-500">{tenant.property_name}</p>
              <p className="text-xs text-gray-400">Unit {tenant.unit_number}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {selectedTenant ? (
          <>
            {/* Header */}
            <div className="p-6 border-b bg-white">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{selectedTenant.name}</h1>
                  <p className="text-gray-500">
                    {selectedTenant.property_name} • Unit {selectedTenant.unit_number}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSendStatement}
                    className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Mail size={16} />
                    Email Statement
                  </button>
                  <button
                    onClick={handleExport}
                    className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Download size={16} />
                    Export PDF
                  </button>
                </div>
              </div>

              {/* Summary Cards */}
              {summary && (
                <div className="grid grid-cols-5 gap-4">
                  <div className={`p-4 rounded-lg ${
                    summary.current_balance > 0 ? 'bg-red-50' : 
                    summary.current_balance < 0 ? 'bg-emerald-50' : 'bg-gray-50'
                  }`}>
                    <p className="text-sm text-gray-500">Current Balance</p>
                    <p className={`text-2xl font-bold ${
                      summary.current_balance > 0 ? 'text-red-600' :
                      summary.current_balance < 0 ? 'text-emerald-600' : 'text-gray-900'
                    }`}>
                      {formatCurrency(Math.abs(summary.current_balance))}
                      {summary.current_balance < 0 && <span className="text-sm ml-1">(credit)</span>}
                    </p>
                    {summary.days_delinquent > 0 && (
                      <p className="text-sm text-red-600 mt-1">{summary.days_delinquent} days past due</p>
                    )}
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-500">Total Charges</p>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.total_charges)}</p>
                  </div>
                  <div className="p-4 bg-emerald-50 rounded-lg">
                    <p className="text-sm text-gray-500">Total Payments</p>
                    <p className="text-2xl font-bold text-emerald-600">{formatCurrency(summary.total_payments)}</p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-gray-500">Monthly Rent</p>
                    <p className="text-2xl font-bold text-blue-600">{formatCurrency(selectedTenant.monthly_rent)}</p>
                  </div>
                  <div className="p-4 bg-violet-50 rounded-lg">
                    <p className="text-sm text-gray-500">Last Payment</p>
                    <p className="text-lg font-bold text-violet-600">
                      {summary.last_payment_amount ? formatCurrency(summary.last_payment_amount) : '-'}
                    </p>
                    {summary.last_payment_date && (
                      <p className="text-xs text-gray-500">
                        {format(parseISO(summary.last_payment_date), 'MMM d, yyyy')}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Actions & Filters */}
            <div className="p-4 bg-white border-b flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setActiveTab('ledger')}
                  className={`px-4 py-2 rounded-lg ${
                    activeTab === 'ledger' ? 'bg-violet-100 text-violet-700' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Ledger
                </button>
                <button
                  onClick={() => setActiveTab('recurring')}
                  className={`px-4 py-2 rounded-lg ${
                    activeTab === 'recurring' ? 'bg-violet-100 text-violet-700' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Recurring Charges ({recurringCharges.length})
                </button>
                <div className="h-6 w-px bg-gray-200" />
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-gray-400" />
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                  />
                  <span className="text-gray-400">to</span>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowChargeModal(true)}
                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 flex items-center gap-2"
                >
                  <ArrowDownRight size={16} />
                  Add Charge
                </button>
                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2"
                >
                  <ArrowUpRight size={16} />
                  Record Payment
                </button>
                <button
                  onClick={() => setShowCreditModal(true)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
                >
                  <Plus size={16} />
                  Add Credit
                </button>
              </div>
            </div>

            {/* Ledger Content */}
            <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
              {activeTab === 'ledger' ? (
                <LedgerTable entries={ledgerEntries} formatCurrency={formatCurrency} />
              ) : (
                <RecurringChargesTable charges={recurringCharges} formatCurrency={formatCurrency} />
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <User className="mx-auto text-gray-300 mb-4" size={64} />
              <h3 className="font-semibold text-gray-900">Select a Tenant</h3>
              <p className="text-gray-500 mt-1">Choose a tenant from the list to view their ledger</p>
            </div>
          </div>
        )}
      </div>

      {/* Add Charge Modal */}
      {showChargeModal && selectedTenant && (
        <AddChargeModal
          tenant={selectedTenant}
          onClose={() => setShowChargeModal(false)}
          onAdded={() => {
            setShowChargeModal(false);
            loadLedgerData();
          }}
        />
      )}

      {/* Add Payment Modal */}
      {showPaymentModal && selectedTenant && (
        <AddPaymentModal
          tenant={selectedTenant}
          currentBalance={summary?.current_balance || 0}
          onClose={() => setShowPaymentModal(false)}
          onAdded={() => {
            setShowPaymentModal(false);
            loadLedgerData();
          }}
        />
      )}

      {/* Add Credit Modal */}
      {showCreditModal && selectedTenant && (
        <AddCreditModal
          tenant={selectedTenant}
          onClose={() => setShowCreditModal(false)}
          onAdded={() => {
            setShowCreditModal(false);
            loadLedgerData();
          }}
        />
      )}
    </div>
  );
};

// Ledger Table Component
interface LedgerTableProps {
  entries: LedgerEntry[];
  formatCurrency: (amount: number) => string;
}

const LedgerTable: React.FC<LedgerTableProps> = ({ entries, formatCurrency }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Date</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Description</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Type</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Charges</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Payments</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Balance</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Reference</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {entries.map(entry => {
            const typeColor = typeColorConfig[entry.type];
            const isCharge = entry.type === 'charge';
            const isPayment = entry.type === 'payment' || entry.type === 'refund';

            return (
              <tr key={entry.id} className={`hover:bg-gray-50 ${typeColor.bg}`}>
                <td className="px-4 py-4">
                  <p className="text-gray-900">{format(parseISO(entry.date), 'MMM d, yyyy')}</p>
                </td>
                <td className="px-4 py-4">
                  <p className="font-medium text-gray-900">{entry.description}</p>
                  <p className="text-sm text-gray-500">{categoryConfig[entry.category]?.label}</p>
                </td>
                <td className="px-4 py-4 text-center">
                  <Badge className={typeColor.badge}>
                    {entry.type}
                  </Badge>
                </td>
                <td className="px-4 py-4 text-right">
                  {isCharge && (
                    <span className="font-medium text-red-600">
                      {formatCurrency(entry.amount)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-4 text-right">
                  {(isPayment || entry.type === 'credit') && (
                    <span className="font-medium text-emerald-600">
                      {formatCurrency(entry.amount)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-4 text-right">
                  <span className={`font-bold ${
                    entry.balance_after > 0 ? 'text-red-600' :
                    entry.balance_after < 0 ? 'text-emerald-600' : 'text-gray-900'
                  }`}>
                    {formatCurrency(Math.abs(entry.balance_after))}
                    {entry.balance_after < 0 && ' CR'}
                  </span>
                </td>
                <td className="px-4 py-4 text-right">
                  {entry.reference_number && (
                    <span className="text-sm text-gray-500 font-mono">{entry.reference_number}</span>
                  )}
                  {entry.payment_method && (
                    <p className="text-xs text-gray-400">{entry.payment_method}</p>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {entries.length === 0 && (
        <div className="text-center py-12">
          <Receipt className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Transactions</h3>
          <p className="text-gray-500 mt-1">No ledger entries for this period</p>
        </div>
      )}
    </div>
  );
};

// Recurring Charges Table Component
interface RecurringChargesTableProps {
  charges: RecurringCharge[];
  formatCurrency: (amount: number) => string;
}

const RecurringChargesTable: React.FC<RecurringChargesTableProps> = ({ charges, formatCurrency }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Description</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Category</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Amount</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Frequency</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Next Charge</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {charges.map(charge => (
            <tr key={charge.id} className="hover:bg-gray-50">
              <td className="px-4 py-4">
                <p className="font-medium text-gray-900">{charge.description}</p>
              </td>
              <td className="px-4 py-4">
                <Badge className="bg-gray-100 text-gray-700">
                  {categoryConfig[charge.category]?.label || charge.category}
                </Badge>
              </td>
              <td className="px-4 py-4 text-right">
                <span className="font-bold text-gray-900">{formatCurrency(charge.amount)}</span>
              </td>
              <td className="px-4 py-4 text-center">
                <span className="text-gray-600 capitalize">{charge.frequency}</span>
              </td>
              <td className="px-4 py-4 text-center">
                <span className="text-gray-600">
                  {format(parseISO(charge.next_charge_date), 'MMM d, yyyy')}
                </span>
              </td>
              <td className="px-4 py-4 text-center">
                <Badge className={charge.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}>
                  {charge.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {charges.length === 0 && (
        <div className="text-center py-12">
          <Clock className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Recurring Charges</h3>
          <p className="text-gray-500 mt-1">Set up recurring charges for this tenant</p>
        </div>
      )}
    </div>
  );
};

// Add Charge Modal
interface AddChargeModalProps {
  tenant: Tenant;
  onClose: () => void;
  onAdded: () => void;
}

const AddChargeModal: React.FC<AddChargeModalProps> = ({ tenant, onClose, onAdded }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    category: 'rent' as LedgerCategory,
    description: '',
    amount: '',
    notes: ''
  });

  const chargeCategories = Object.entries(categoryConfig)
    .filter(([_, config]) => config.type === 'charge')
    .map(([key, config]) => ({ key, label: config.label }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await ledgerApi.addCharge(tenant.id, {
        date: formData.date,
        category: formData.category,
        description: formData.description || categoryConfig[formData.category].label,
        amount: parseFloat(formData.amount),
        notes: formData.notes || undefined
      });
      showToast('Charge added', 'success');
      onAdded();
    } catch (error) {
      showToast('Failed to add charge', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Charge" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-500">Charging to</p>
          <p className="font-medium text-gray-900">{tenant.name}</p>
          <p className="text-sm text-gray-500">{tenant.property_name} • Unit {tenant.unit_number}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as LedgerCategory }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {chargeCategories.map(({ key, label }) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder={`e.g., ${categoryConfig[formData.category].label} - January 2026`}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Amount *</label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
              required
              step="0.01"
              min="0"
              className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={2}
            placeholder="Optional notes..."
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
            className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Add Charge
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Add Payment Modal
interface AddPaymentModalProps {
  tenant: Tenant;
  currentBalance: number;
  onClose: () => void;
  onAdded: () => void;
}

const AddPaymentModal: React.FC<AddPaymentModalProps> = ({ tenant, currentBalance, onClose, onAdded }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    amount: currentBalance > 0 ? currentBalance.toString() : '',
    payment_method: 'check',
    reference_number: '',
    notes: ''
  });

  const paymentMethods = [
    { value: 'check', label: 'Check' },
    { value: 'ach', label: 'ACH / Bank Transfer' },
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'debit_card', label: 'Debit Card' },
    { value: 'cash', label: 'Cash' },
    { value: 'money_order', label: 'Money Order' },
    { value: 'online', label: 'Online Payment' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await ledgerApi.addPayment(tenant.id, {
        date: formData.date,
        amount: parseFloat(formData.amount),
        payment_method: formData.payment_method,
        reference_number: formData.reference_number || undefined,
        notes: formData.notes || undefined
      });
      showToast('Payment recorded', 'success');
      onAdded();
    } catch (error) {
      showToast('Failed to record payment', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Record Payment" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-emerald-50 rounded-lg">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-emerald-600">Payment from</p>
              <p className="font-medium text-emerald-800">{tenant.name}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-emerald-600">Balance Due</p>
              <p className="text-xl font-bold text-emerald-800">
                {currentBalance > 0 ? `$${currentBalance.toLocaleString()}` : '$0'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount *</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                required
                step="0.01"
                min="0"
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method *</label>
            <select
              value={formData.payment_method}
              onChange={(e) => setFormData(prev => ({ ...prev, payment_method: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {paymentMethods.map(method => (
                <option key={method.value} value={method.value}>{method.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Reference #</label>
            <input
              type="text"
              value={formData.reference_number}
              onChange={(e) => setFormData(prev => ({ ...prev, reference_number: e.target.value }))}
              placeholder="Check #, confirmation #"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={2}
            placeholder="Optional notes..."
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

// Add Credit Modal
interface AddCreditModalProps {
  tenant: Tenant;
  onClose: () => void;
  onAdded: () => void;
}

const AddCreditModal: React.FC<AddCreditModalProps> = ({ tenant, onClose, onAdded }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    description: '',
    amount: '',
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await ledgerApi.addCredit(tenant.id, {
        date: formData.date,
        description: formData.description,
        amount: parseFloat(formData.amount),
        notes: formData.notes || undefined
      });
      showToast('Credit added', 'success');
      onAdded();
    } catch (error) {
      showToast('Failed to add credit', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Add Credit" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-600">Credit to</p>
          <p className="font-medium text-blue-800">{tenant.name}</p>
          <p className="text-sm text-blue-600">{tenant.property_name} • Unit {tenant.unit_number}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount *</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                required
                step="0.01"
                min="0"
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Reason *</label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            required
            placeholder="e.g., Rent concession, Maintenance credit"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={2}
            placeholder="Optional notes..."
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
            className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Add Credit
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TenantLedger;
