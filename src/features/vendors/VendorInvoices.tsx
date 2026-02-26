// Vendor Invoice Management Component
// src/features/vendors/VendorInvoices.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  Plus,
  Edit,
  Trash2,
  Check,
  Clock,
  AlertTriangle,
  DollarSign,
  Download,
  Upload,
  Search,
  Filter,
  Building,
  Calendar,
  Eye,
  CheckCircle,
  XCircle,
  Loader2,
  MoreVertical
} from 'lucide-react';
import { format, parseISO, differenceInDays, addDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface VendorInvoice {
  id: string;
  invoice_number: string;
  vendor_id: string;
  vendor_name: string;
  property_id?: string;
  property_name?: string;
  work_order_id?: string;
  work_order_number?: string;
  amount: number;
  tax_amount?: number;
  total_amount: number;
  invoice_date: string;
  due_date: string;
  paid_date?: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid' | 'overdue';
  category: string;
  description: string;
  line_items?: InvoiceLineItem[];
  document_url?: string;
  notes?: string;
  approved_by?: string;
  created_at: string;
}

interface InvoiceLineItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

interface PaymentBatch {
  id: string;
  batch_number: string;
  invoice_count: number;
  total_amount: number;
  status: 'pending' | 'processing' | 'completed';
  created_at: string;
}

const vendorInvoiceApi = {
  getInvoices: async (filters?: any): Promise<VendorInvoice[]> => {
    const response = await apiClient.get('/vendor-invoices', { params: filters });
    return response.data;
  },
  createInvoice: async (invoice: Partial<VendorInvoice>): Promise<VendorInvoice> => {
    const response = await apiClient.post('/vendor-invoices', invoice);
    return response.data;
  },
  updateInvoice: async (id: string, invoice: Partial<VendorInvoice>): Promise<VendorInvoice> => {
    const response = await apiClient.patch(`/vendor-invoices/${id}`, invoice);
    return response.data;
  },
  deleteInvoice: async (id: string): Promise<void> => {
    await apiClient.delete(`/vendor-invoices/${id}`);
  },
  approveInvoice: async (id: string): Promise<void> => {
    await apiClient.post(`/vendor-invoices/${id}/approve`);
  },
  rejectInvoice: async (id: string, reason: string): Promise<void> => {
    await apiClient.post(`/vendor-invoices/${id}/reject`, { reason });
  },
  markAsPaid: async (id: string, paidDate: string): Promise<void> => {
    await apiClient.post(`/vendor-invoices/${id}/pay`, { paid_date: paidDate });
  },
  createPaymentBatch: async (invoiceIds: string[]): Promise<PaymentBatch> => {
    const response = await apiClient.post('/vendor-invoices/batch', { invoice_ids: invoiceIds });
    return response.data;
  },
  uploadDocument: async (invoiceId: string, file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post(`/vendor-invoices/${invoiceId}/document`, formData);
    return response.data.url;
  }
};

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700', icon: Clock },
  approved: { label: 'Approved', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700', icon: XCircle },
  paid: { label: 'Paid', color: 'bg-emerald-100 text-emerald-700', icon: Check },
  overdue: { label: 'Overdue', color: 'bg-red-100 text-red-700', icon: AlertTriangle }
};

const categories = [
  'Maintenance',
  'Repairs',
  'Utilities',
  'Landscaping',
  'Cleaning',
  'Security',
  'Supplies',
  'Professional Services',
  'Insurance',
  'Other'
];

export const VendorInvoices: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState<VendorInvoice[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedInvoices, setSelectedInvoices] = useState<Set<string>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<VendorInvoice | null>(null);
  const [showInvoiceDetail, setShowInvoiceDetail] = useState<VendorInvoice | null>(null);

  useEffect(() => {
    loadInvoices();
  }, [statusFilter, categoryFilter]);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const data = await vendorInvoiceApi.getInvoices({
        status: statusFilter !== 'all' ? statusFilter : undefined,
        category: categoryFilter !== 'all' ? categoryFilter : undefined
      });
      setInvoices(data);
    } catch (error) {
      showToast('Failed to load invoices', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (invoice: VendorInvoice) => {
    try {
      await vendorInvoiceApi.approveInvoice(invoice.id);
      showToast('Invoice approved', 'success');
      loadInvoices();
    } catch (error) {
      showToast('Failed to approve invoice', 'error');
    }
  };

  const handleReject = async (invoice: VendorInvoice) => {
    const reason = prompt('Reason for rejection:');
    if (!reason) return;
    
    try {
      await vendorInvoiceApi.rejectInvoice(invoice.id, reason);
      showToast('Invoice rejected', 'success');
      loadInvoices();
    } catch (error) {
      showToast('Failed to reject invoice', 'error');
    }
  };

  const handleMarkAsPaid = async (invoice: VendorInvoice) => {
    try {
      await vendorInvoiceApi.markAsPaid(invoice.id, format(new Date(), 'yyyy-MM-dd'));
      showToast('Invoice marked as paid', 'success');
      loadInvoices();
    } catch (error) {
      showToast('Failed to mark as paid', 'error');
    }
  };

  const handleCreateBatch = async () => {
    if (selectedInvoices.size === 0) return;
    
    try {
      const batch = await vendorInvoiceApi.createPaymentBatch(Array.from(selectedInvoices));
      showToast(`Payment batch created: ${batch.batch_number}`, 'success');
      setSelectedInvoices(new Set());
      loadInvoices();
    } catch (error) {
      showToast('Failed to create batch', 'error');
    }
  };

  const handleDelete = async (invoice: VendorInvoice) => {
    if (!confirm(`Delete invoice ${invoice.invoice_number}?`)) return;
    
    try {
      await vendorInvoiceApi.deleteInvoice(invoice.id);
      setInvoices(prev => prev.filter(i => i.id !== invoice.id));
      showToast('Invoice deleted', 'success');
    } catch (error) {
      showToast('Failed to delete invoice', 'error');
    }
  };

  const toggleSelectInvoice = (id: string) => {
    setSelectedInvoices(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const filteredInvoices = useMemo(() => {
    return invoices.filter(invoice => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          invoice.invoice_number.toLowerCase().includes(query) ||
          invoice.vendor_name.toLowerCase().includes(query) ||
          invoice.property_name?.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [invoices, searchQuery]);

  const stats = {
    totalPending: invoices.filter(i => i.status === 'pending').length,
    totalApproved: invoices.filter(i => i.status === 'approved').length,
    totalOverdue: invoices.filter(i => i.status === 'overdue').length,
    pendingAmount: invoices
      .filter(i => ['pending', 'approved'].includes(i.status))
      .reduce((sum, i) => sum + i.total_amount, 0),
    overdueAmount: invoices
      .filter(i => i.status === 'overdue')
      .reduce((sum, i) => sum + i.total_amount, 0)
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
          <h1 className="text-2xl font-bold text-gray-900">Vendor Invoices</h1>
          <p className="text-gray-500 mt-1">Manage and process vendor payments</p>
        </div>
        <div className="flex items-center gap-3">
          {selectedInvoices.size > 0 && (
            <button
              onClick={handleCreateBatch}
              className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <DollarSign size={18} />
              Create Payment Batch ({selectedInvoices.size})
            </button>
          )}
          <button
            onClick={() => {
              setEditingInvoice(null);
              setShowModal(true);
            }}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Plus size={18} />
            Add Invoice
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-amber-600">{stats.totalPending}</p>
          <p className="text-sm text-gray-500">Pending Review</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-blue-600">{stats.totalApproved}</p>
          <p className="text-sm text-gray-500">Approved (Unpaid)</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-red-600">{stats.totalOverdue}</p>
          <p className="text-sm text-gray-500">Overdue</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-gray-900">
            ${stats.pendingAmount.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500">Pending Amount</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-4">
          <p className="text-2xl font-bold text-red-600">
            ${stats.overdueAmount.toLocaleString()}
          </p>
          <p className="text-sm text-gray-500">Overdue Amount</p>
        </div>
      </div>

      {/* Overdue Alert */}
      {stats.totalOverdue > 0 && (
        <div className="bg-red-50 rounded-xl p-4 flex items-center gap-4">
          <AlertTriangle className="text-red-600" size={24} />
          <div className="flex-1">
            <p className="font-medium text-red-800">
              {stats.totalOverdue} overdue invoice{stats.totalOverdue > 1 ? 's' : ''} totaling ${stats.overdueAmount.toLocaleString()}
            </p>
            <p className="text-sm text-red-600">Process these invoices to avoid late payment penalties</p>
          </div>
          <button
            onClick={() => setStatusFilter('overdue')}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            View Overdue
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search invoices..."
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
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {filteredInvoices.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Invoices Found</h3>
            <p className="text-gray-500 mt-1">No invoices match your filter criteria</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="w-12 px-4 py-3">
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedInvoices(new Set(
                          filteredInvoices
                            .filter(i => i.status === 'approved')
                            .map(i => i.id)
                        ));
                      } else {
                        setSelectedInvoices(new Set());
                      }
                    }}
                    className="rounded border-gray-300 text-violet-600"
                  />
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Invoice</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Vendor</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Due Date</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredInvoices.map(invoice => {
                const status = statusConfig[invoice.status];
                const StatusIcon = status.icon;
                const daysUntilDue = differenceInDays(parseISO(invoice.due_date), new Date());
                const isDueSoon = daysUntilDue >= 0 && daysUntilDue <= 7;

                return (
                  <tr key={invoice.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      {invoice.status === 'approved' && (
                        <input
                          type="checkbox"
                          checked={selectedInvoices.has(invoice.id)}
                          onChange={() => toggleSelectInvoice(invoice.id)}
                          className="rounded border-gray-300 text-violet-600"
                        />
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setShowInvoiceDetail(invoice)}
                        className="text-left hover:text-violet-600"
                      >
                        <p className="font-medium text-gray-900">{invoice.invoice_number}</p>
                        <p className="text-sm text-gray-500">{invoice.category}</p>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{invoice.vendor_name}</td>
                    <td className="px-4 py-3">
                      {invoice.property_name ? (
                        <div className="flex items-center gap-2">
                          <Building size={14} className="text-gray-400" />
                          <span className="text-gray-700">{invoice.property_name}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <p className="font-medium text-gray-900">
                        ${invoice.total_amount.toLocaleString()}
                      </p>
                      {invoice.tax_amount && (
                        <p className="text-xs text-gray-500">
                          incl. ${invoice.tax_amount.toLocaleString()} tax
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className={isDueSoon ? 'text-amber-500' : 'text-gray-400'} />
                        <span className={isDueSoon ? 'text-amber-600 font-medium' : 'text-gray-700'}>
                          {format(parseISO(invoice.due_date), 'MMM d, yyyy')}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={status.color}>
                        <StatusIcon size={14} className="mr-1" />
                        {status.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        {invoice.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(invoice)}
                              className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg"
                              title="Approve"
                            >
                              <CheckCircle size={16} />
                            </button>
                            <button
                              onClick={() => handleReject(invoice)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                              title="Reject"
                            >
                              <XCircle size={16} />
                            </button>
                          </>
                        )}
                        {invoice.status === 'approved' && (
                          <button
                            onClick={() => handleMarkAsPaid(invoice)}
                            className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg"
                            title="Mark as Paid"
                          >
                            <DollarSign size={16} />
                          </button>
                        )}
                        <button
                          onClick={() => setShowInvoiceDetail(invoice)}
                          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(invoice)}
                          className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Invoice Modal */}
      {showModal && (
        <InvoiceModal
          invoice={editingInvoice}
          onClose={() => {
            setShowModal(false);
            setEditingInvoice(null);
          }}
          onSave={() => {
            setShowModal(false);
            setEditingInvoice(null);
            loadInvoices();
          }}
        />
      )}

      {/* Invoice Detail Modal */}
      {showInvoiceDetail && (
        <InvoiceDetailModal
          invoice={showInvoiceDetail}
          onClose={() => setShowInvoiceDetail(null)}
          onApprove={() => {
            handleApprove(showInvoiceDetail);
            setShowInvoiceDetail(null);
          }}
          onReject={() => {
            handleReject(showInvoiceDetail);
            setShowInvoiceDetail(null);
          }}
          onPay={() => {
            handleMarkAsPaid(showInvoiceDetail);
            setShowInvoiceDetail(null);
          }}
        />
      )}
    </div>
  );
};

// Invoice Modal
interface InvoiceModalProps {
  invoice: VendorInvoice | null;
  onClose: () => void;
  onSave: () => void;
}

const InvoiceModal: React.FC<InvoiceModalProps> = ({
  invoice,
  onClose,
  onSave
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    invoice_number: invoice?.invoice_number || '',
    vendor_id: invoice?.vendor_id || '',
    property_id: invoice?.property_id || '',
    amount: invoice?.amount || '',
    tax_amount: invoice?.tax_amount || '',
    invoice_date: invoice?.invoice_date || format(new Date(), 'yyyy-MM-dd'),
    due_date: invoice?.due_date || format(addDays(new Date(), 30), 'yyyy-MM-dd'),
    category: invoice?.category || 'Maintenance',
    description: invoice?.description || '',
    notes: invoice?.notes || ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      const payload = {
        ...formData,
        total_amount: parseFloat(formData.amount as string) + (parseFloat(formData.tax_amount as string) || 0)
      };
      
      if (invoice) {
        await vendorInvoiceApi.updateInvoice(invoice.id, payload);
        showToast('Invoice updated', 'success');
      } else {
        await vendorInvoiceApi.createInvoice(payload);
        showToast('Invoice created', 'success');
      }
      onSave();
    } catch (error) {
      showToast('Failed to save invoice', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={invoice ? 'Edit Invoice' : 'Add Invoice'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Invoice Number
            </label>
            <input
              type="text"
              value={formData.invoice_number}
              onChange={(e) => setFormData(prev => ({ ...prev, invoice_number: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount
            </label>
            <input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
              required
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tax Amount
            </label>
            <input
              type="number"
              value={formData.tax_amount}
              onChange={(e) => setFormData(prev => ({ ...prev, tax_amount: e.target.value }))}
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Total
            </label>
            <input
              type="text"
              value={`$${((parseFloat(formData.amount as string) || 0) + (parseFloat(formData.tax_amount as string) || 0)).toFixed(2)}`}
              disabled
              className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Invoice Date
            </label>
            <input
              type="date"
              value={formData.invoice_date}
              onChange={(e) => setFormData(prev => ({ ...prev, invoice_date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Due Date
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

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={3}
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
            {invoice ? 'Save Changes' : 'Add Invoice'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Invoice Detail Modal
interface InvoiceDetailModalProps {
  invoice: VendorInvoice;
  onClose: () => void;
  onApprove: () => void;
  onReject: () => void;
  onPay: () => void;
}

const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({
  invoice,
  onClose,
  onApprove,
  onReject,
  onPay
}) => {
  const status = statusConfig[invoice.status];
  const StatusIcon = status.icon;

  return (
    <Modal isOpen={true} onClose={onClose} title="Invoice Details" size="lg">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{invoice.invoice_number}</h3>
            <p className="text-sm text-gray-500">{invoice.vendor_name}</p>
          </div>
          <Badge className={status.color}>
            <StatusIcon size={14} className="mr-1" />
            {status.label}
          </Badge>
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-500">Category</p>
            <p className="font-medium text-gray-900">{invoice.category}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Property</p>
            <p className="font-medium text-gray-900">{invoice.property_name || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Invoice Date</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(invoice.invoice_date), 'MMMM d, yyyy')}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Due Date</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(invoice.due_date), 'MMMM d, yyyy')}
            </p>
          </div>
        </div>

        {/* Amounts */}
        <div className="p-4 bg-violet-50 rounded-lg">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-violet-700">Subtotal</span>
              <span className="font-medium text-violet-900">${invoice.amount.toLocaleString()}</span>
            </div>
            {invoice.tax_amount && (
              <div className="flex justify-between">
                <span className="text-violet-700">Tax</span>
                <span className="font-medium text-violet-900">${invoice.tax_amount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-violet-200">
              <span className="font-medium text-violet-900">Total</span>
              <span className="text-xl font-bold text-violet-900">${invoice.total_amount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Description */}
        {invoice.description && (
          <div>
            <p className="text-sm text-gray-500 mb-1">Description</p>
            <p className="text-gray-700">{invoice.description}</p>
          </div>
        )}

        {/* Document Link */}
        {invoice.document_url && (
          <a
            href={invoice.document_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-violet-600 hover:text-violet-700"
          >
            <Download size={16} />
            View Invoice Document
          </a>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Close
          </button>
          <div className="flex items-center gap-2">
            {invoice.status === 'pending' && (
              <>
                <button
                  onClick={onReject}
                  className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50"
                >
                  Reject
                </button>
                <button
                  onClick={onApprove}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                >
                  Approve
                </button>
              </>
            )}
            {invoice.status === 'approved' && (
              <button
                onClick={onPay}
                className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
              >
                Mark as Paid
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default VendorInvoices;
