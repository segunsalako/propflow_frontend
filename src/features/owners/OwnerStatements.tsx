// Owner Statements Component
// src/features/owners/OwnerStatements.tsx

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Calendar,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Building,
  ChevronDown,
  ChevronRight,
  Loader2,
  Filter,
  Mail,
  Printer,
  Eye,
  Check,
  Clock,
  AlertCircle,
  PieChart,
  BarChart3
} from 'lucide-react';
import { format, parseISO, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface OwnerStatement {
  id: string;
  owner_id: string;
  owner_name: string;
  period_start: string;
  period_end: string;
  status: 'draft' | 'pending' | 'approved' | 'sent';
  properties: PropertyStatement[];
  summary: StatementSummary;
  distributions: Distribution[];
  created_at: string;
  sent_at?: string;
}

interface PropertyStatement {
  property_id: string;
  property_name: string;
  address: string;
  units_count: number;
  occupancy_rate: number;
  income: IncomeItem[];
  expenses: ExpenseItem[];
  total_income: number;
  total_expenses: number;
  net_income: number;
}

interface IncomeItem {
  category: string;
  description: string;
  amount: number;
  date?: string;
}

interface ExpenseItem {
  category: string;
  description: string;
  amount: number;
  date?: string;
  vendor?: string;
}

interface StatementSummary {
  total_income: number;
  total_expenses: number;
  net_income: number;
  management_fee: number;
  reserve_contribution: number;
  owner_distribution: number;
  previous_balance: number;
  ending_balance: number;
}

interface Distribution {
  id: string;
  amount: number;
  method: 'ach' | 'check' | 'wire';
  status: 'pending' | 'processing' | 'completed';
  scheduled_date: string;
  processed_date?: string;
}

interface Owner {
  id: string;
  name: string;
  email: string;
  properties_count: number;
}

const ownerApi = {
  getOwners: async (): Promise<Owner[]> => {
    const response = await apiClient.get('/owners');
    return response.data;
  },
  getStatements: async (ownerId?: string, period?: string): Promise<OwnerStatement[]> => {
    const response = await apiClient.get('/owner-statements', {
      params: { owner_id: ownerId, period }
    });
    return response.data;
  },
  getStatement: async (id: string): Promise<OwnerStatement> => {
    const response = await apiClient.get(`/owner-statements/${id}`);
    return response.data;
  },
  generateStatements: async (period: string, ownerIds?: string[]): Promise<OwnerStatement[]> => {
    const response = await apiClient.post('/owner-statements/generate', {
      period,
      owner_ids: ownerIds
    });
    return response.data;
  },
  approveStatement: async (id: string): Promise<void> => {
    await apiClient.post(`/owner-statements/${id}/approve`);
  },
  sendStatement: async (id: string): Promise<void> => {
    await apiClient.post(`/owner-statements/${id}/send`);
  },
  exportStatement: async (id: string, format: 'pdf' | 'xlsx'): Promise<Blob> => {
    const response = await apiClient.get(`/owner-statements/${id}/export`, {
      params: { format },
      responseType: 'blob'
    });
    return response.data;
  },
  bulkSend: async (ids: string[]): Promise<void> => {
    await apiClient.post('/owner-statements/bulk-send', { ids });
  }
};

const statusConfig = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-700', icon: FileText },
  pending: { label: 'Pending Review', color: 'bg-amber-100 text-amber-700', icon: Clock },
  approved: { label: 'Approved', color: 'bg-blue-100 text-blue-700', icon: Check },
  sent: { label: 'Sent', color: 'bg-emerald-100 text-emerald-700', icon: Mail }
};

export const OwnerStatements: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [statements, setStatements] = useState<OwnerStatement[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [ownerFilter, setOwnerFilter] = useState<string>('');
  const [periodFilter, setPeriodFilter] = useState<string>(format(subMonths(new Date(), 1), 'yyyy-MM'));
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedStatement, setSelectedStatement] = useState<OwnerStatement | null>(null);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [showGenerateModal, setShowGenerateModal] = useState(false);

  useEffect(() => {
    loadData();
  }, [ownerFilter, periodFilter, statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statementsData, ownersData] = await Promise.all([
        ownerApi.getStatements(ownerFilter || undefined, periodFilter || undefined),
        ownerApi.getOwners()
      ]);
      setStatements(statusFilter === 'all' 
        ? statementsData 
        : statementsData.filter(s => s.status === statusFilter)
      );
      setOwners(ownersData);
    } catch (error) {
      showToast('Failed to load statements', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (statement: OwnerStatement) => {
    try {
      await ownerApi.approveStatement(statement.id);
      showToast('Statement approved', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to approve statement', 'error');
    }
  };

  const handleSend = async (statement: OwnerStatement) => {
    try {
      await ownerApi.sendStatement(statement.id);
      showToast('Statement sent', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to send statement', 'error');
    }
  };

  const handleBulkSend = async () => {
    if (selectedItems.size === 0) return;
    
    try {
      await ownerApi.bulkSend(Array.from(selectedItems));
      showToast(`${selectedItems.size} statements sent`, 'success');
      setSelectedItems(new Set());
      loadData();
    } catch (error) {
      showToast('Failed to send statements', 'error');
    }
  };

  const handleExport = async (statement: OwnerStatement, format: 'pdf' | 'xlsx') => {
    try {
      const blob = await ownerApi.exportStatement(statement.id, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `statement-${statement.owner_name}-${statement.period_start}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Statement exported', 'success');
    } catch (error) {
      showToast('Failed to export statement', 'error');
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectAll = () => {
    const approvedIds = statements.filter(s => s.status === 'approved').map(s => s.id);
    setSelectedItems(new Set(approvedIds));
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const totals = {
    income: statements.reduce((sum, s) => sum + s.summary.total_income, 0),
    expenses: statements.reduce((sum, s) => sum + s.summary.total_expenses, 0),
    distributions: statements.reduce((sum, s) => sum + s.summary.owner_distribution, 0)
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
          <h1 className="text-2xl font-bold text-gray-900">Owner Statements</h1>
          <p className="text-gray-500 mt-1">Generate and send monthly owner statements</p>
        </div>
        <button
          onClick={() => setShowGenerateModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <FileText size={18} />
          Generate Statements
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Total Income</p>
          <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totals.income)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Total Expenses</p>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(totals.expenses)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Owner Distributions</p>
          <p className="text-2xl font-bold text-violet-600">{formatCurrency(totals.distributions)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-sm text-gray-500">Statements</p>
          <p className="text-2xl font-bold text-gray-900">{statements.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-gray-400" />
            <input
              type="month"
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">All Owners</option>
            {owners.map(owner => (
              <option key={owner.id} value={owner.id}>{owner.name}</option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            {['all', 'draft', 'pending', 'approved', 'sent'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-sm rounded-lg transition ${
                  statusFilter === status
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'All' : statusConfig[status as keyof typeof statusConfig]?.label}
              </button>
            ))}
          </div>

          {selectedItems.size > 0 && (
            <div className="ml-auto flex items-center gap-2">
              <span className="text-sm text-gray-500">{selectedItems.size} selected</span>
              <button
                onClick={handleBulkSend}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2"
              >
                <Mail size={16} />
                Send Selected
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Statements List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  onChange={selectAll}
                  className="rounded border-gray-300 text-violet-600"
                />
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Owner</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Period</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Income</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Expenses</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Distribution</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {statements.map(statement => {
              const status = statusConfig[statement.status];
              const StatusIcon = status.icon;

              return (
                <tr key={statement.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={selectedItems.has(statement.id)}
                      onChange={() => toggleSelect(statement.id)}
                      disabled={statement.status !== 'approved'}
                      className="rounded border-gray-300 text-violet-600 disabled:opacity-50"
                    />
                  </td>
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{statement.owner_name}</p>
                      <p className="text-sm text-gray-500">
                        {statement.properties.length} properties
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-gray-900">
                      {format(parseISO(statement.period_start), 'MMMM yyyy')}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-right text-emerald-600 font-medium">
                    {formatCurrency(statement.summary.total_income)}
                  </td>
                  <td className="px-4 py-4 text-right text-red-600">
                    {formatCurrency(statement.summary.total_expenses)}
                  </td>
                  <td className="px-4 py-4 text-right font-semibold text-gray-900">
                    {formatCurrency(statement.summary.owner_distribution)}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge className={status.color}>
                      <StatusIcon size={14} className="mr-1" />
                      {status.label}
                    </Badge>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedStatement(statement)}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                        title="View"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => handleExport(statement, 'pdf')}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                        title="Download PDF"
                      >
                        <Download size={16} />
                      </button>
                      {statement.status === 'pending' && (
                        <button
                          onClick={() => handleApprove(statement)}
                          className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          Approve
                        </button>
                      )}
                      {statement.status === 'approved' && (
                        <button
                          onClick={() => handleSend(statement)}
                          className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                        >
                          Send
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {statements.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Statements</h3>
            <p className="text-gray-500 mt-1">Generate statements for the selected period</p>
          </div>
        )}
      </div>

      {/* Generate Modal */}
      {showGenerateModal && (
        <GenerateStatementsModal
          owners={owners}
          onClose={() => setShowGenerateModal(false)}
          onGenerated={() => {
            setShowGenerateModal(false);
            loadData();
          }}
        />
      )}

      {/* Statement Detail Modal */}
      {selectedStatement && (
        <StatementDetailModal
          statement={selectedStatement}
          onClose={() => setSelectedStatement(null)}
          onExport={(format) => handleExport(selectedStatement, format)}
        />
      )}
    </div>
  );
};

// Generate Statements Modal
interface GenerateStatementsModalProps {
  owners: Owner[];
  onClose: () => void;
  onGenerated: () => void;
}

const GenerateStatementsModal: React.FC<GenerateStatementsModalProps> = ({
  owners,
  onClose,
  onGenerated
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [period, setPeriod] = useState(format(subMonths(new Date(), 1), 'yyyy-MM'));
  const [selectedOwners, setSelectedOwners] = useState<Set<string>>(new Set());

  const toggleOwner = (id: string) => {
    setSelectedOwners(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectAll = () => {
    setSelectedOwners(new Set(owners.map(o => o.id)));
  };

  const handleGenerate = async () => {
    try {
      setLoading(true);
      await ownerApi.generateStatements(
        period,
        selectedOwners.size > 0 ? Array.from(selectedOwners) : undefined
      );
      showToast('Statements generated', 'success');
      onGenerated();
    } catch (error) {
      showToast('Failed to generate statements', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Generate Owner Statements" size="md">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Statement Period
          </label>
          <input
            type="month"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Select Owners
            </label>
            <button
              onClick={selectAll}
              className="text-sm text-violet-600 hover:text-violet-700"
            >
              Select All
            </button>
          </div>
          <div className="max-h-64 overflow-y-auto border rounded-lg divide-y">
            {owners.map(owner => (
              <label
                key={owner.id}
                className="flex items-center justify-between p-3 hover:bg-gray-50 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedOwners.has(owner.id)}
                    onChange={() => toggleOwner(owner.id)}
                    className="rounded text-violet-600 focus:ring-violet-500"
                  />
                  <div>
                    <p className="font-medium text-gray-900">{owner.name}</p>
                    <p className="text-sm text-gray-500">{owner.email}</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">{owner.properties_count} properties</span>
              </label>
            ))}
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {selectedOwners.size === 0 
              ? 'All owners will be included'
              : `${selectedOwners.size} owner(s) selected`}
          </p>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Generate Statements
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Statement Detail Modal
interface StatementDetailModalProps {
  statement: OwnerStatement;
  onClose: () => void;
  onExport: (format: 'pdf' | 'xlsx') => void;
}

const StatementDetailModal: React.FC<StatementDetailModalProps> = ({
  statement,
  onClose,
  onExport
}) => {
  const [expandedProperties, setExpandedProperties] = useState<Set<string>>(new Set());

  const toggleProperty = (id: string) => {
    setExpandedProperties(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Owner Statement" size="xl">
      <div className="space-y-6 max-h-[70vh] overflow-y-auto">
        {/* Header */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{statement.owner_name}</h3>
              <p className="text-gray-500">
                Statement Period: {format(parseISO(statement.period_start), 'MMMM d')} - {format(parseISO(statement.period_end), 'MMMM d, yyyy')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onExport('pdf')}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
              >
                <Download size={16} />
                PDF
              </button>
              <button
                onClick={() => onExport('xlsx')}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
              >
                <Download size={16} />
                Excel
              </button>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-4 gap-4">
          <div className="p-4 bg-emerald-50 rounded-lg">
            <p className="text-sm text-emerald-600">Total Income</p>
            <p className="text-xl font-bold text-emerald-700">
              {formatCurrency(statement.summary.total_income)}
            </p>
          </div>
          <div className="p-4 bg-red-50 rounded-lg">
            <p className="text-sm text-red-600">Total Expenses</p>
            <p className="text-xl font-bold text-red-700">
              {formatCurrency(statement.summary.total_expenses)}
            </p>
          </div>
          <div className="p-4 bg-amber-50 rounded-lg">
            <p className="text-sm text-amber-600">Management Fee</p>
            <p className="text-xl font-bold text-amber-700">
              {formatCurrency(statement.summary.management_fee)}
            </p>
          </div>
          <div className="p-4 bg-violet-50 rounded-lg">
            <p className="text-sm text-violet-600">Owner Distribution</p>
            <p className="text-xl font-bold text-violet-700">
              {formatCurrency(statement.summary.owner_distribution)}
            </p>
          </div>
        </div>

        {/* Properties */}
        <div>
          <h4 className="font-semibold text-gray-900 mb-3">Property Details</h4>
          <div className="space-y-3">
            {statement.properties.map(property => {
              const isExpanded = expandedProperties.has(property.property_id);

              return (
                <div key={property.property_id} className="border rounded-lg overflow-hidden">
                  <button
                    onClick={() => toggleProperty(property.property_id)}
                    className="w-full p-4 flex items-center justify-between hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      <Building className="text-gray-400" size={20} />
                      <div className="text-left">
                        <p className="font-medium text-gray-900">{property.property_name}</p>
                        <p className="text-sm text-gray-500">{property.address}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Net Income</p>
                        <p className={`font-semibold ${property.net_income >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {formatCurrency(property.net_income)}
                        </p>
                      </div>
                      {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t bg-gray-50 p-4">
                      <div className="grid grid-cols-2 gap-6">
                        {/* Income */}
                        <div>
                          <h5 className="font-medium text-emerald-700 mb-2">Income</h5>
                          <div className="space-y-1">
                            {property.income.map((item, i) => (
                              <div key={i} className="flex justify-between text-sm">
                                <span className="text-gray-600">{item.description}</span>
                                <span className="text-emerald-600">{formatCurrency(item.amount)}</span>
                              </div>
                            ))}
                            <div className="flex justify-between text-sm font-semibold pt-2 border-t">
                              <span>Total Income</span>
                              <span className="text-emerald-700">{formatCurrency(property.total_income)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Expenses */}
                        <div>
                          <h5 className="font-medium text-red-700 mb-2">Expenses</h5>
                          <div className="space-y-1">
                            {property.expenses.map((item, i) => (
                              <div key={i} className="flex justify-between text-sm">
                                <span className="text-gray-600">{item.description}</span>
                                <span className="text-red-600">{formatCurrency(item.amount)}</span>
                              </div>
                            ))}
                            <div className="flex justify-between text-sm font-semibold pt-2 border-t">
                              <span>Total Expenses</span>
                              <span className="text-red-700">{formatCurrency(property.total_expenses)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Distributions */}
        {statement.distributions.length > 0 && (
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Distributions</h4>
            <div className="space-y-2">
              {statement.distributions.map(dist => (
                <div key={dist.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{formatCurrency(dist.amount)}</p>
                    <p className="text-sm text-gray-500">
                      {dist.method.toUpperCase()} • Scheduled {format(parseISO(dist.scheduled_date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <Badge className={
                    dist.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                    dist.status === 'processing' ? 'bg-amber-100 text-amber-700' :
                    'bg-gray-100 text-gray-700'
                  }>
                    {dist.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default OwnerStatements;
