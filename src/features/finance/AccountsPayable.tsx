// Accounts Payable Component
// src/features/finance/AccountsPayable.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Receipt,
  DollarSign,
  Calendar,
  Building,
  Search,
  Filter,
  Download,
  Upload,
  Plus,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Send,
  CreditCard,
  Banknote,
  FileText,
  Loader2,
  ChevronDown,
  ChevronRight,
  Users,
  ArrowUpRight,
  Paperclip,
  MoreVertical,
  Check,
  X
} from 'lucide-react';
import { format, parseISO, differenceInDays, addDays, isAfter, isBefore } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Bill {
  id: string;
  vendor_id: string;
  vendor_name: string;
  property_id?: string;
  property_name?: string;
  category: string;
  bill_number?: string;
  description: string;
  amount: number;
  tax?: number;
  total: number;
  status: 'draft' | 'pending_approval' | 'approved' | 'scheduled' | 'paid' | 'void' | 'overdue';
  bill_date: string;
  due_date: string;
  payment_date?: string;
  payment_method?: string;
  payment_reference?: string;
  recurring: boolean;
  recurring_frequency?: 'monthly' | 'quarterly' | 'annually';
  attachments: Attachment[];
  notes?: string;
  created_by: string;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
}

interface Attachment {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
}

interface Vendor {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  category: string;
  payment_terms: number;
  preferred_payment_method: string;
  account_number?: string;
  routing_number?: string;
  total_paid_ytd: number;
  outstanding_balance: number;
}

interface PaymentSummary {
  total_outstanding: number;
  overdue: number;
  due_this_week: number;
  due_this_month: number;
  paid_this_month: number;
  bills_pending_approval: number;
  scheduled_payments: number;
}

const billApi = {
  getBills: async (filters?: any): Promise<Bill[]> => {
    const response = await apiClient.get('/bills', { params: filters });
    return response.data;
  },
  getBill: async (id: string): Promise<Bill> => {
    const response = await apiClient.get(`/bills/${id}`);
    return response.data;
  },
  createBill: async (data: Partial<Bill>): Promise<Bill> => {
    const response = await apiClient.post('/bills', data);
    return response.data;
  },
  updateBill: async (id: string, data: Partial<Bill>): Promise<Bill> => {
    const response = await apiClient.patch(`/bills/${id}`, data);
    return response.data;
  },
  deleteBill: async (id: string): Promise<void> => {
    await apiClient.delete(`/bills/${id}`);
  },
  approveBill: async (id: string): Promise<void> => {
    await apiClient.post(`/bills/${id}/approve`);
  },
  rejectBill: async (id: string, reason: string): Promise<void> => {
    await apiClient.post(`/bills/${id}/reject`, { reason });
  },
  payBill: async (id: string, paymentData: any): Promise<void> => {
    await apiClient.post(`/bills/${id}/pay`, paymentData);
  },
  schedulePay: async (id: string, date: string): Promise<void> => {
    await apiClient.post(`/bills/${id}/schedule`, { date });
  },
  getSummary: async (): Promise<PaymentSummary> => {
    const response = await apiClient.get('/bills/summary');
    return response.data;
  },
  getVendors: async (): Promise<Vendor[]> => {
    const response = await apiClient.get('/vendors');
    return response.data;
  },
  exportBills: async (filters: any): Promise<Blob> => {
    const response = await apiClient.get('/bills/export', {
      params: filters,
      responseType: 'blob'
    });
    return response.data;
  }
};

const statusConfig = {
  draft: { label: 'Draft', color: 'bg-gray-100 text-gray-600', icon: FileText },
  pending_approval: { label: 'Pending Approval', color: 'bg-amber-100 text-amber-700', icon: Clock },
  approved: { label: 'Approved', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  scheduled: { label: 'Scheduled', color: 'bg-violet-100 text-violet-700', icon: Calendar },
  paid: { label: 'Paid', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  void: { label: 'Void', color: 'bg-gray-100 text-gray-500', icon: XCircle },
  overdue: { label: 'Overdue', color: 'bg-red-100 text-red-700', icon: AlertTriangle }
};

const categoryConfig = {
  utilities: { label: 'Utilities', color: 'text-blue-600' },
  maintenance: { label: 'Maintenance', color: 'text-amber-600' },
  insurance: { label: 'Insurance', color: 'text-violet-600' },
  property_tax: { label: 'Property Tax', color: 'text-red-600' },
  management_fee: { label: 'Management Fee', color: 'text-emerald-600' },
  supplies: { label: 'Supplies', color: 'text-pink-600' },
  professional_services: { label: 'Professional Services', color: 'text-cyan-600' },
  mortgage: { label: 'Mortgage', color: 'text-indigo-600' },
  other: { label: 'Other', color: 'text-gray-600' }
};

export const AccountsPayable: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [bills, setBills] = useState<Bill[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [summary, setSummary] = useState<PaymentSummary | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBills, setSelectedBills] = useState<Set<string>>(new Set());
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);

  useEffect(() => {
    loadData();
  }, [statusFilter, categoryFilter, dateRange]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [billsData, vendorsData, summaryData] = await Promise.all([
        billApi.getBills({
          status: statusFilter !== 'all' ? statusFilter : undefined,
          category: categoryFilter !== 'all' ? categoryFilter : undefined,
          start_date: dateRange.start || undefined,
          end_date: dateRange.end || undefined
        }),
        billApi.getVendors(),
        billApi.getSummary()
      ]);
      setBills(billsData);
      setVendors(vendorsData);
      setSummary(summaryData);
    } catch (error) {
      showToast('Failed to load bills', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveBill = async (bill: Bill) => {
    try {
      await billApi.approveBill(bill.id);
      showToast('Bill approved', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to approve bill', 'error');
    }
  };

  const handleRejectBill = async (bill: Bill) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;
    
    try {
      await billApi.rejectBill(bill.id, reason);
      showToast('Bill rejected', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to reject bill', 'error');
    }
  };

  const handleDeleteBill = async (bill: Bill) => {
    if (!confirm(`Delete bill from ${bill.vendor_name}?`)) return;
    
    try {
      await billApi.deleteBill(bill.id);
      showToast('Bill deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete bill', 'error');
    }
  };

  const handleExport = async () => {
    try {
      const blob = await billApi.exportBills({
        status: statusFilter !== 'all' ? statusFilter : undefined,
        category: categoryFilter !== 'all' ? categoryFilter : undefined
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bills-export.xlsx';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Export complete', 'success');
    } catch (error) {
      showToast('Failed to export', 'error');
    }
  };

  const toggleSelectBill = (billId: string) => {
    setSelectedBills(prev => {
      const next = new Set(prev);
      if (next.has(billId)) {
        next.delete(billId);
      } else {
        next.add(billId);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedBills.size === filteredBills.length) {
      setSelectedBills(new Set());
    } else {
      setSelectedBills(new Set(filteredBills.map(b => b.id)));
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const filteredBills = useMemo(() => {
    let filtered = bills;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(b =>
        b.vendor_name.toLowerCase().includes(query) ||
        b.description.toLowerCase().includes(query) ||
        b.bill_number?.toLowerCase().includes(query)
      );
    }
    return filtered;
  }, [bills, searchQuery]);

  const groupedByVendor = useMemo(() => {
    return filteredBills.reduce((acc, bill) => {
      if (!acc[bill.vendor_id]) {
        acc[bill.vendor_id] = {
          vendor_id: bill.vendor_id,
          vendor_name: bill.vendor_name,
          bills: [],
          total: 0
        };
      }
      acc[bill.vendor_id].bills.push(bill);
      acc[bill.vendor_id].total += bill.total;
      return acc;
    }, {} as Record<string, { vendor_id: string; vendor_name: string; bills: Bill[]; total: number }>);
  }, [filteredBills]);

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
          <h1 className="text-2xl font-bold text-gray-900">Accounts Payable</h1>
          <p className="text-gray-500 mt-1">Manage bills and vendor payments</p>
        </div>
        <div className="flex items-center gap-3">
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
            New Bill
          </button>
        </div>
      </div>

      {/* Alert Banners */}
      {summary && summary.overdue > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-red-500" size={24} />
            <div>
              <p className="font-medium text-red-800">
                {formatCurrency(summary.overdue)} Overdue
              </p>
              <p className="text-sm text-red-600">
                You have overdue bills that require immediate attention
              </p>
            </div>
          </div>
          <button 
            onClick={() => setStatusFilter('overdue')}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            View Overdue
          </button>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-6 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Total Outstanding</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.total_outstanding)}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Overdue</p>
            <p className="text-2xl font-bold text-red-600">{formatCurrency(summary.overdue)}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Due This Week</p>
            <p className="text-2xl font-bold text-amber-600">{formatCurrency(summary.due_this_week)}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Due This Month</p>
            <p className="text-2xl font-bold text-blue-600">{formatCurrency(summary.due_this_month)}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Paid This Month</p>
            <p className="text-2xl font-bold text-emerald-600">{formatCurrency(summary.paid_this_month)}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <p className="text-sm text-gray-500">Pending Approval</p>
            <p className="text-2xl font-bold text-violet-600">{summary.bills_pending_approval}</p>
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
              placeholder="Search vendors, bills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Status</option>
            {Object.entries(statusConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="all">All Categories</option>
            {Object.entries(categoryConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
            <span className="text-gray-500">to</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedBills.size > 0 && (
          <div className="mt-4 pt-4 border-t flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {selectedBills.size} bill{selectedBills.size > 1 ? 's' : ''} selected
            </span>
            <button
              onClick={() => setShowPayModal(true)}
              className="px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-1"
            >
              <CreditCard size={14} />
              Pay Selected
            </button>
            <button
              onClick={() => setSelectedBills(new Set())}
              className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              Clear Selection
            </button>
          </div>
        )}
      </div>

      {/* Bills Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedBills.size === filteredBills.length && filteredBills.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                />
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Vendor / Description</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Category</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Amount</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Due Date</th>
              <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredBills.map(bill => {
              const status = statusConfig[bill.status];
              const StatusIcon = status.icon;
              const category = categoryConfig[bill.category as keyof typeof categoryConfig];
              const daysUntilDue = differenceInDays(parseISO(bill.due_date), new Date());
              const isOverdue = daysUntilDue < 0 && !['paid', 'void'].includes(bill.status);

              return (
                <tr key={bill.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={selectedBills.has(bill.id)}
                      onChange={() => toggleSelectBill(bill.id)}
                      className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                    />
                  </td>
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{bill.vendor_name}</p>
                      <p className="text-sm text-gray-500 truncate max-w-xs">{bill.description}</p>
                      {bill.bill_number && (
                        <p className="text-xs text-gray-400">#{bill.bill_number}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {bill.property_name ? (
                      <span className="text-gray-900">{bill.property_name}</span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <span className={category?.color || 'text-gray-600'}>
                      {category?.label || bill.category}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(bill.total)}</p>
                    {bill.tax && (
                      <p className="text-xs text-gray-500">Tax: {formatCurrency(bill.tax)}</p>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <p className={`font-medium ${isOverdue ? 'text-red-600' : 'text-gray-900'}`}>
                      {format(parseISO(bill.due_date), 'MMM d, yyyy')}
                    </p>
                    {!['paid', 'void'].includes(bill.status) && (
                      <p className={`text-xs ${
                        isOverdue ? 'text-red-500' :
                        daysUntilDue <= 7 ? 'text-amber-500' :
                        'text-gray-500'
                      }`}>
                        {isOverdue ? `${Math.abs(daysUntilDue)} days overdue` :
                         daysUntilDue === 0 ? 'Due today' :
                         `${daysUntilDue} days left`}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <Badge className={status.color}>
                      <StatusIcon size={14} className="mr-1" />
                      {status.label}
                    </Badge>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-1">
                      {bill.status === 'pending_approval' && (
                        <>
                          <button
                            onClick={() => handleApproveBill(bill)}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                            title="Approve"
                          >
                            <Check size={16} />
                          </button>
                          <button
                            onClick={() => handleRejectBill(bill)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                            title="Reject"
                          >
                            <X size={16} />
                          </button>
                        </>
                      )}
                      {bill.status === 'approved' && (
                        <button
                          onClick={() => {
                            setSelectedBill(bill);
                            setShowPayModal(true);
                          }}
                          className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                          title="Pay"
                        >
                          <CreditCard size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedBill(bill)}
                        className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                        title="View"
                      >
                        <Eye size={16} />
                      </button>
                      {['draft', 'pending_approval'].includes(bill.status) && (
                        <button
                          onClick={() => handleDeleteBill(bill)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredBills.length === 0 && (
          <div className="text-center py-12">
            <Receipt className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Bills Found</h3>
            <p className="text-gray-500 mt-1">Create a new bill to get started</p>
          </div>
        )}
      </div>

      {/* Create Bill Modal */}
      {showCreateModal && (
        <CreateBillModal
          vendors={vendors}
          onClose={() => setShowCreateModal(false)}
          onCreated={() => {
            setShowCreateModal(false);
            loadData();
          }}
        />
      )}

      {/* Pay Bill Modal */}
      {showPayModal && (
        <PayBillModal
          bills={selectedBill ? [selectedBill] : filteredBills.filter(b => selectedBills.has(b.id))}
          onClose={() => {
            setShowPayModal(false);
            setSelectedBill(null);
          }}
          onPaid={() => {
            setShowPayModal(false);
            setSelectedBill(null);
            setSelectedBills(new Set());
            loadData();
          }}
        />
      )}

      {/* Bill Detail Modal */}
      {selectedBill && !showPayModal && (
        <BillDetailModal
          bill={selectedBill}
          onClose={() => setSelectedBill(null)}
          onApprove={() => {
            handleApproveBill(selectedBill);
            setSelectedBill(null);
          }}
          onPay={() => setShowPayModal(true)}
        />
      )}
    </div>
  );
};

// Create Bill Modal
interface CreateBillModalProps {
  vendors: Vendor[];
  onClose: () => void;
  onCreated: () => void;
}

const CreateBillModal: React.FC<CreateBillModalProps> = ({ vendors, onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    vendor_id: '',
    property_id: '',
    category: 'utilities',
    bill_number: '',
    description: '',
    amount: '',
    tax: '',
    bill_date: format(new Date(), 'yyyy-MM-dd'),
    due_date: '',
    recurring: false,
    recurring_frequency: 'monthly' as const,
    notes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const amount = parseFloat(formData.amount);
    const tax = formData.tax ? parseFloat(formData.tax) : 0;

    try {
      setLoading(true);
      await billApi.createBill({
        ...formData,
        amount,
        tax,
        total: amount + tax
      });
      showToast('Bill created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create bill', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Create New Bill" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vendor *
            </label>
            <select
              value={formData.vendor_id}
              onChange={(e) => setFormData(prev => ({ ...prev, vendor_id: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">Select vendor...</option>
              {vendors.map(v => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Property (Optional)
            </label>
            <select
              value={formData.property_id}
              onChange={(e) => setFormData(prev => ({ ...prev, property_id: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">Select property...</option>
              <option value="1">Sunset Apartments</option>
              <option value="2">Downtown Plaza</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category *
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {Object.entries(categoryConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bill Number
            </label>
            <input
              type="text"
              value={formData.bill_number}
              onChange={(e) => setFormData(prev => ({ ...prev, bill_number: e.target.value }))}
              placeholder="INV-001"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            required
            placeholder="Enter bill description"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount *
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
              Tax
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="number"
                value={formData.tax}
                onChange={(e) => setFormData(prev => ({ ...prev, tax: e.target.value }))}
                step="0.01"
                className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Total
            </label>
            <div className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg font-medium">
              ${((parseFloat(formData.amount) || 0) + (parseFloat(formData.tax) || 0)).toFixed(2)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bill Date *
            </label>
            <input
              type="date"
              value={formData.bill_date}
              onChange={(e) => setFormData(prev => ({ ...prev, bill_date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Due Date *
            </label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData(prev => ({ ...prev, due_date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.recurring}
              onChange={(e) => setFormData(prev => ({ ...prev, recurring: e.target.checked }))}
              className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
            />
            <span className="text-sm text-gray-700">Recurring bill</span>
          </label>
          {formData.recurring && (
            <select
              value={formData.recurring_frequency}
              onChange={(e) => setFormData(prev => ({ ...prev, recurring_frequency: e.target.value as any }))}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="annually">Annually</option>
            </select>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={2}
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
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Create Bill
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Pay Bill Modal
interface PayBillModalProps {
  bills: Bill[];
  onClose: () => void;
  onPaid: () => void;
}

const PayBillModal: React.FC<PayBillModalProps> = ({ bills, onClose, onPaid }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [paymentData, setPaymentData] = useState({
    method: 'ach',
    reference: '',
    date: format(new Date(), 'yyyy-MM-dd')
  });

  const totalAmount = bills.reduce((sum, b) => sum + b.total, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await Promise.all(bills.map(bill => billApi.payBill(bill.id, paymentData)));
      showToast(`${bills.length} bill(s) paid`, 'success');
      onPaid();
    } catch (error) {
      showToast('Failed to process payment', 'error');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Pay Bills" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-600">{bills.length} bill(s) selected</span>
            <span className="text-xl font-bold text-gray-900">{formatCurrency(totalAmount)}</span>
          </div>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {bills.map(bill => (
              <div key={bill.id} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{bill.vendor_name}</span>
                <span className="font-medium">{formatCurrency(bill.total)}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Method
          </label>
          <select
            value={paymentData.method}
            onChange={(e) => setPaymentData(prev => ({ ...prev, method: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="ach">ACH / Bank Transfer</option>
            <option value="check">Check</option>
            <option value="credit_card">Credit Card</option>
            <option value="wire">Wire Transfer</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payment Date
          </label>
          <input
            type="date"
            value={paymentData.date}
            onChange={(e) => setPaymentData(prev => ({ ...prev, date: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reference Number
          </label>
          <input
            type="text"
            value={paymentData.reference}
            onChange={(e) => setPaymentData(prev => ({ ...prev, reference: e.target.value }))}
            placeholder="Check number, transaction ID, etc."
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
            Pay {formatCurrency(totalAmount)}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Bill Detail Modal
interface BillDetailModalProps {
  bill: Bill;
  onClose: () => void;
  onApprove: () => void;
  onPay: () => void;
}

const BillDetailModal: React.FC<BillDetailModalProps> = ({ bill, onClose, onApprove, onPay }) => {
  const status = statusConfig[bill.status];
  const StatusIcon = status.icon;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Bill Details" size="lg">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h3 className="font-semibold text-gray-900 text-lg">{bill.vendor_name}</h3>
            <p className="text-gray-500">{bill.description}</p>
            {bill.bill_number && (
              <p className="text-sm text-gray-400 mt-1">Bill #{bill.bill_number}</p>
            )}
          </div>
          <Badge className={status.color}>
            <StatusIcon size={14} className="mr-1" />
            {status.label}
          </Badge>
        </div>

        {/* Amount Summary */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-sm text-gray-500">Subtotal</p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(bill.amount)}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-sm text-gray-500">Tax</p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(bill.tax || 0)}</p>
          </div>
          <div className="p-4 bg-violet-50 rounded-lg text-center">
            <p className="text-sm text-violet-600">Total</p>
            <p className="text-xl font-bold text-violet-700">{formatCurrency(bill.total)}</p>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Bill Date</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(bill.bill_date), 'MMMM d, yyyy')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Due Date</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(bill.due_date), 'MMMM d, yyyy')}
            </p>
          </div>
          {bill.property_name && (
            <div>
              <p className="text-sm text-gray-500">Property</p>
              <p className="font-medium text-gray-900">{bill.property_name}</p>
            </div>
          )}
          <div>
            <p className="text-sm text-gray-500">Category</p>
            <p className="font-medium text-gray-900 capitalize">{bill.category.replace('_', ' ')}</p>
          </div>
          {bill.recurring && (
            <div>
              <p className="text-sm text-gray-500">Recurring</p>
              <p className="font-medium text-gray-900 capitalize">{bill.recurring_frequency}</p>
            </div>
          )}
        </div>

        {/* Payment Info */}
        {bill.status === 'paid' && (
          <div className="p-4 bg-emerald-50 rounded-lg">
            <h4 className="font-medium text-emerald-800 mb-2">Payment Information</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-emerald-600">Payment Date</p>
                <p className="font-medium text-emerald-800">
                  {bill.payment_date && format(parseISO(bill.payment_date), 'MMMM d, yyyy')}
                </p>
              </div>
              <div>
                <p className="text-emerald-600">Payment Method</p>
                <p className="font-medium text-emerald-800 capitalize">
                  {bill.payment_method?.replace('_', ' ')}
                </p>
              </div>
              {bill.payment_reference && (
                <div>
                  <p className="text-emerald-600">Reference</p>
                  <p className="font-medium text-emerald-800">{bill.payment_reference}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Attachments */}
        {bill.attachments.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Attachments</h4>
            <div className="space-y-2">
              {bill.attachments.map(att => (
                <div key={att.id} className="flex items-center justify-between p-2 border rounded-lg">
                  <div className="flex items-center gap-2">
                    <Paperclip className="text-gray-400" size={16} />
                    <span className="text-sm text-gray-900">{att.name}</span>
                  </div>
                  <a
                    href={att.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-violet-600 hover:underline"
                  >
                    View
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Notes */}
        {bill.notes && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Notes</h4>
            <p className="text-gray-600 text-sm">{bill.notes}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t">
          <div className="text-sm text-gray-500">
            Created {format(parseISO(bill.created_at), 'MMM d, yyyy')} by {bill.created_by}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Close
            </button>
            {bill.status === 'pending_approval' && (
              <button
                onClick={onApprove}
                className="px-4 py-2 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700"
              >
                Approve
              </button>
            )}
            {['approved', 'overdue'].includes(bill.status) && (
              <button
                onClick={onPay}
                className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
              >
                <CreditCard size={16} />
                Pay Now
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default AccountsPayable;
