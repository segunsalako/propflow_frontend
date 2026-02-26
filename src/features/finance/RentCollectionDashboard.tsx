// Rent Collection Dashboard Component
// src/features/finance/RentCollectionDashboard.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Users,
  Building,
  Search,
  Filter,
  Download,
  Send,
  Bell,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  CreditCard,
  Banknote,
  Loader2,
  ChevronRight,
  ChevronDown,
  Mail,
  Phone,
  MessageSquare,
  RefreshCw,
  MoreVertical,
  FileText,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { format, parseISO, startOfMonth, endOfMonth, differenceInDays, addDays } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface RentCollectionSummary {
  period: string;
  total_expected: number;
  total_collected: number;
  total_outstanding: number;
  collection_rate: number;
  units_paid: number;
  units_partial: number;
  units_unpaid: number;
  total_units: number;
  late_fees_collected: number;
  late_fees_outstanding: number;
  prepaid: number;
  credits: number;
}

interface TenantPayment {
  id: string;
  tenant_id: string;
  tenant_name: string;
  property_id: string;
  property_name: string;
  unit_number: string;
  rent_amount: number;
  amount_paid: number;
  balance: number;
  status: 'paid' | 'partial' | 'unpaid' | 'late' | 'pending' | 'waived';
  due_date: string;
  paid_date?: string;
  payment_method?: string;
  late_fee?: number;
  late_fee_applied: boolean;
  days_late: number;
  auto_pay_enabled: boolean;
  last_reminder_sent?: string;
  contact: {
    email: string;
    phone: string;
  };
  payment_history: PaymentRecord[];
}

interface PaymentRecord {
  id: string;
  amount: number;
  date: string;
  method: string;
  reference?: string;
  type: 'rent' | 'late_fee' | 'deposit' | 'other';
}

interface CollectionTrend {
  month: string;
  expected: number;
  collected: number;
  rate: number;
}

const rentApi = {
  getSummary: async (period: string): Promise<RentCollectionSummary> => {
    const response = await apiClient.get('/rent/summary', { params: { period } });
    return response.data;
  },
  getPayments: async (period: string, status?: string): Promise<TenantPayment[]> => {
    const response = await apiClient.get('/rent/payments', { params: { period, status } });
    return response.data;
  },
  getTrends: async (): Promise<CollectionTrend[]> => {
    const response = await apiClient.get('/rent/trends');
    return response.data;
  },
  recordPayment: async (tenantId: string, data: Partial<PaymentRecord>): Promise<void> => {
    await apiClient.post(`/rent/payments/${tenantId}`, data);
  },
  sendReminder: async (tenantId: string, type: 'email' | 'sms'): Promise<void> => {
    await apiClient.post(`/rent/reminder/${tenantId}`, { type });
  },
  applyLateFee: async (tenantId: string): Promise<void> => {
    await apiClient.post(`/rent/late-fee/${tenantId}`);
  },
  waiveLateFee: async (tenantId: string): Promise<void> => {
    await apiClient.post(`/rent/waive-late-fee/${tenantId}`);
  },
  exportReport: async (period: string, format: 'pdf' | 'xlsx'): Promise<Blob> => {
    const response = await apiClient.get('/rent/export', {
      params: { period, format },
      responseType: 'blob'
    });
    return response.data;
  }
};

const statusConfig = {
  paid: { label: 'Paid', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  partial: { label: 'Partial', color: 'bg-amber-100 text-amber-700', icon: Clock },
  unpaid: { label: 'Unpaid', color: 'bg-red-100 text-red-700', icon: XCircle },
  late: { label: 'Late', color: 'bg-red-100 text-red-700', icon: AlertTriangle },
  pending: { label: 'Pending', color: 'bg-blue-100 text-blue-700', icon: Clock },
  waived: { label: 'Waived', color: 'bg-gray-100 text-gray-500', icon: CheckCircle }
};

export const RentCollectionDashboard: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(format(new Date(), 'yyyy-MM'));
  const [summary, setSummary] = useState<RentCollectionSummary | null>(null);
  const [payments, setPayments] = useState<TenantPayment[]>([]);
  const [trends, setTrends] = useState<CollectionTrend[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<TenantPayment | null>(null);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [expandedProperties, setExpandedProperties] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadData();
  }, [period, statusFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [summaryData, paymentsData, trendsData] = await Promise.all([
        rentApi.getSummary(period),
        rentApi.getPayments(period, statusFilter !== 'all' ? statusFilter : undefined),
        rentApi.getTrends()
      ]);
      setSummary(summaryData);
      setPayments(paymentsData);
      setTrends(trendsData);
    } catch (error) {
      showToast('Failed to load rent data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSendReminder = async (payment: TenantPayment, type: 'email' | 'sms') => {
    try {
      await rentApi.sendReminder(payment.tenant_id, type);
      showToast(`${type === 'email' ? 'Email' : 'SMS'} reminder sent`, 'success');
      loadData();
    } catch (error) {
      showToast('Failed to send reminder', 'error');
    }
  };

  const handleApplyLateFee = async (payment: TenantPayment) => {
    try {
      await rentApi.applyLateFee(payment.tenant_id);
      showToast('Late fee applied', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to apply late fee', 'error');
    }
  };

  const handleWaiveLateFee = async (payment: TenantPayment) => {
    try {
      await rentApi.waiveLateFee(payment.tenant_id);
      showToast('Late fee waived', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to waive late fee', 'error');
    }
  };

  const handleExport = async (format: 'pdf' | 'xlsx') => {
    try {
      const blob = await rentApi.exportReport(period, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rent-collection-${period}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Report exported', 'success');
    } catch (error) {
      showToast('Failed to export report', 'error');
    }
  };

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

  // Filter and group by property
  const filteredPayments = useMemo(() => {
    let filtered = payments;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.tenant_name.toLowerCase().includes(query) ||
        p.property_name.toLowerCase().includes(query) ||
        p.unit_number.toLowerCase().includes(query)
      );
    }
    return filtered;
  }, [payments, searchQuery]);

  const groupedByProperty = useMemo(() => {
    return filteredPayments.reduce((acc, payment) => {
      if (!acc[payment.property_id]) {
        acc[payment.property_id] = {
          property_id: payment.property_id,
          property_name: payment.property_name,
          payments: [],
          totals: { expected: 0, collected: 0, outstanding: 0 }
        };
      }
      acc[payment.property_id].payments.push(payment);
      acc[payment.property_id].totals.expected += payment.rent_amount;
      acc[payment.property_id].totals.collected += payment.amount_paid;
      acc[payment.property_id].totals.outstanding += payment.balance;
      return acc;
    }, {} as Record<string, { property_id: string; property_name: string; payments: TenantPayment[]; totals: { expected: number; collected: number; outstanding: number } }>);
  }, [filteredPayments]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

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
          <h1 className="text-2xl font-bold text-gray-900">Rent Collection</h1>
          <p className="text-gray-500 mt-1">Track and manage rent payments</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="month"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
          <button
            onClick={() => handleExport('xlsx')}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Download size={18} />
            Export
          </button>
          <button
            onClick={() => setShowRecordModal(true)}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <DollarSign size={18} />
            Record Payment
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Expected</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.total_expected)}</p>
              </div>
              <div className="p-3 bg-gray-100 rounded-xl">
                <Calendar className="text-gray-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Collected</p>
                <p className="text-2xl font-bold text-emerald-600">{formatCurrency(summary.total_collected)}</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-xl">
                <CheckCircle className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Outstanding</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(summary.total_outstanding)}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-xl">
                <AlertTriangle className="text-red-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Collection Rate</p>
                <p className="text-2xl font-bold text-violet-600">{summary.collection_rate.toFixed(1)}%</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-xl">
                <TrendingUp className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Late Fees</p>
                <p className="text-2xl font-bold text-amber-600">{formatCurrency(summary.late_fees_collected)}</p>
                <p className="text-xs text-gray-400">{formatCurrency(summary.late_fees_outstanding)} pending</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-xl">
                <Clock className="text-amber-600" size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status Breakdown */}
      {summary && (
        <div className="bg-white rounded-xl shadow-sm p-4">
          <h3 className="font-medium text-gray-900 mb-4">Payment Status</h3>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="h-4 rounded-full bg-gray-100 overflow-hidden flex">
                <div
                  className="bg-emerald-500 h-full"
                  style={{ width: `${(summary.units_paid / summary.total_units) * 100}%` }}
                />
                <div
                  className="bg-amber-500 h-full"
                  style={{ width: `${(summary.units_partial / summary.total_units) * 100}%` }}
                />
                <div
                  className="bg-red-500 h-full"
                  style={{ width: `${(summary.units_unpaid / summary.total_units) * 100}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-gray-600">Paid ({summary.units_paid})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="text-gray-600">Partial ({summary.units_partial})</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-gray-600">Unpaid ({summary.units_unpaid})</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Collection Trend Chart */}
      {trends.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-medium text-gray-900 mb-4">Collection Trend (12 Months)</h3>
          <div className="h-48">
            <svg viewBox="0 0 800 200" className="w-full h-full">
              {/* Grid lines */}
              {[0, 25, 50, 75, 100].map(pct => (
                <g key={pct}>
                  <line
                    x1="60"
                    y1={180 - pct * 1.6}
                    x2="780"
                    y2={180 - pct * 1.6}
                    stroke="#e5e7eb"
                    strokeDasharray="4"
                  />
                  <text x="50" y={185 - pct * 1.6} textAnchor="end" className="text-xs fill-gray-400">
                    {pct}%
                  </text>
                </g>
              ))}
              
              {/* Bars */}
              {trends.map((trend, i) => {
                const barWidth = 50;
                const gap = 10;
                const x = 70 + i * (barWidth + gap);
                const height = trend.rate * 1.6;
                
                return (
                  <g key={trend.month}>
                    <rect
                      x={x}
                      y={180 - height}
                      width={barWidth}
                      height={height}
                      fill={trend.rate >= 95 ? '#10b981' : trend.rate >= 85 ? '#f59e0b' : '#ef4444'}
                      rx="4"
                    />
                    <text
                      x={x + barWidth / 2}
                      y="195"
                      textAnchor="middle"
                      className="text-xs fill-gray-500"
                    >
                      {format(parseISO(trend.month + '-01'), 'MMM')}
                    </text>
                  </g>
                );
              })}
            </svg>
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
              placeholder="Search tenants, properties..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex items-center gap-2">
            {['all', 'paid', 'partial', 'unpaid', 'late'].map(status => (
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

      {/* Payments by Property */}
      <div className="space-y-4">
        {Object.values(groupedByProperty).map(group => {
          const isExpanded = expandedProperties.has(group.property_id);
          const paidCount = group.payments.filter(p => p.status === 'paid').length;
          const unpaidCount = group.payments.filter(p => ['unpaid', 'late'].includes(p.status)).length;

          return (
            <div key={group.property_id} className="bg-white rounded-xl shadow-sm overflow-hidden">
              <button
                onClick={() => toggleProperty(group.property_id)}
                className="w-full p-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div className="flex items-center gap-4">
                  <Building className="text-violet-600" size={24} />
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">{group.property_name}</h3>
                    <p className="text-sm text-gray-500">{group.payments.length} units</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Collected</p>
                    <p className="font-semibold text-emerald-600">{formatCurrency(group.totals.collected)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Outstanding</p>
                    <p className="font-semibold text-red-600">{formatCurrency(group.totals.outstanding)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {unpaidCount > 0 && (
                      <Badge className="bg-red-100 text-red-700">{unpaidCount} unpaid</Badge>
                    )}
                    {paidCount === group.payments.length && (
                      <Badge className="bg-emerald-100 text-emerald-700">All paid</Badge>
                    )}
                  </div>
                  {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                </div>
              </button>

              {isExpanded && (
                <div className="border-t">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Tenant / Unit</th>
                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Rent Due</th>
                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Paid</th>
                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Balance</th>
                        <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
                        <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Late Fee</th>
                        <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {group.payments.map(payment => {
                        const status = statusConfig[payment.status];
                        const StatusIcon = status.icon;

                        return (
                          <tr key={payment.id} className="hover:bg-gray-50">
                            <td className="px-4 py-4">
                              <div>
                                <p className="font-medium text-gray-900">{payment.tenant_name}</p>
                                <p className="text-sm text-gray-500">Unit {payment.unit_number}</p>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-right font-medium text-gray-900">
                              {formatCurrency(payment.rent_amount)}
                            </td>
                            <td className="px-4 py-4 text-right">
                              {payment.amount_paid > 0 ? (
                                <span className="text-emerald-600 font-medium">
                                  {formatCurrency(payment.amount_paid)}
                                </span>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                            <td className="px-4 py-4 text-right">
                              {payment.balance > 0 ? (
                                <span className="text-red-600 font-medium">
                                  {formatCurrency(payment.balance)}
                                </span>
                              ) : (
                                <span className="text-emerald-600">$0.00</span>
                              )}
                            </td>
                            <td className="px-4 py-4 text-center">
                              <Badge className={status.color}>
                                <StatusIcon size={14} className="mr-1" />
                                {status.label}
                                {payment.days_late > 0 && ` (${payment.days_late}d)`}
                              </Badge>
                            </td>
                            <td className="px-4 py-4 text-center">
                              {payment.late_fee_applied ? (
                                <span className="text-amber-600 font-medium">
                                  {formatCurrency(payment.late_fee || 0)}
                                </span>
                              ) : payment.days_late > 0 ? (
                                <button
                                  onClick={() => handleApplyLateFee(payment)}
                                  className="text-sm text-amber-600 hover:underline"
                                >
                                  Apply
                                </button>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center justify-end gap-1">
                                {payment.status !== 'paid' && (
                                  <>
                                    <button
                                      onClick={() => handleSendReminder(payment, 'email')}
                                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                                      title="Send Email Reminder"
                                    >
                                      <Mail size={16} />
                                    </button>
                                    <button
                                      onClick={() => handleSendReminder(payment, 'sms')}
                                      className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg"
                                      title="Send SMS Reminder"
                                    >
                                      <MessageSquare size={16} />
                                    </button>
                                  </>
                                )}
                                <button
                                  onClick={() => setSelectedPayment(payment)}
                                  className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg"
                                  title="View Details"
                                >
                                  <DollarSign size={16} />
                                </button>
                              </div>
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

        {Object.keys(groupedByProperty).length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <DollarSign className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Payment Records</h3>
            <p className="text-gray-500 mt-1">No rent payments found for this period</p>
          </div>
        )}
      </div>

      {/* Record Payment Modal */}
      {showRecordModal && (
        <RecordPaymentModal
          payment={selectedPayment}
          onClose={() => {
            setShowRecordModal(false);
            setSelectedPayment(null);
          }}
          onRecorded={() => {
            setShowRecordModal(false);
            setSelectedPayment(null);
            loadData();
          }}
        />
      )}

      {/* Payment Detail Modal */}
      {selectedPayment && !showRecordModal && (
        <PaymentDetailModal
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
          onRecordPayment={() => {
            setShowRecordModal(true);
          }}
          onWaiveLateFee={() => handleWaiveLateFee(selectedPayment)}
        />
      )}
    </div>
  );
};

// Record Payment Modal
interface RecordPaymentModalProps {
  payment?: TenantPayment | null;
  onClose: () => void;
  onRecorded: () => void;
}

const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({ payment, onClose, onRecorded }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    tenant_id: payment?.tenant_id || '',
    amount: payment?.balance?.toString() || '',
    method: 'ach',
    reference: '',
    type: 'rent' as const,
    date: format(new Date(), 'yyyy-MM-dd')
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await rentApi.recordPayment(formData.tenant_id, {
        amount: parseFloat(formData.amount),
        method: formData.method,
        reference: formData.reference || undefined,
        type: formData.type,
        date: formData.date
      });
      showToast('Payment recorded', 'success');
      onRecorded();
    } catch (error) {
      showToast('Failed to record payment', 'error');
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
    <Modal isOpen={true} onClose={onClose} title="Record Payment" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {payment && (
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{payment.tenant_name}</p>
                <p className="text-sm text-gray-500">{payment.property_name} - Unit {payment.unit_number}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Balance Due</p>
                <p className="font-semibold text-red-600">{formatCurrency(payment.balance)}</p>
              </div>
            </div>
          </div>
        )}

        {!payment && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Tenant
            </label>
            <select
              value={formData.tenant_id}
              onChange={(e) => setFormData(prev => ({ ...prev, tenant_id: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="">Select tenant...</option>
              {/* Would be populated from API */}
            </select>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount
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
              Date
            </label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Method
            </label>
            <select
              value={formData.method}
              onChange={(e) => setFormData(prev => ({ ...prev, method: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="ach">ACH / Bank Transfer</option>
              <option value="credit_card">Credit Card</option>
              <option value="check">Check</option>
              <option value="cash">Cash</option>
              <option value="money_order">Money Order</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="rent">Rent</option>
              <option value="late_fee">Late Fee</option>
              <option value="deposit">Security Deposit</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reference Number (Optional)
          </label>
          <input
            type="text"
            value={formData.reference}
            onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))}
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
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Record Payment
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Payment Detail Modal
interface PaymentDetailModalProps {
  payment: TenantPayment;
  onClose: () => void;
  onRecordPayment: () => void;
  onWaiveLateFee: () => void;
}

const PaymentDetailModal: React.FC<PaymentDetailModalProps> = ({
  payment,
  onClose,
  onRecordPayment,
  onWaiveLateFee
}) => {
  const status = statusConfig[payment.status];
  const StatusIcon = status.icon;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Payment Details" size="lg">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h3 className="font-semibold text-gray-900">{payment.tenant_name}</h3>
            <p className="text-gray-500">{payment.property_name} - Unit {payment.unit_number}</p>
          </div>
          <Badge className={status.color}>
            <StatusIcon size={14} className="mr-1" />
            {status.label}
          </Badge>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-4 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500">Rent Due</p>
            <p className="text-xl font-bold text-gray-900">{formatCurrency(payment.rent_amount)}</p>
          </div>
          <div className="p-4 bg-emerald-50 rounded-lg">
            <p className="text-sm text-emerald-600">Paid</p>
            <p className="text-xl font-bold text-emerald-600">{formatCurrency(payment.amount_paid)}</p>
          </div>
          <div className="p-4 bg-red-50 rounded-lg">
            <p className="text-sm text-red-600">Balance</p>
            <p className="text-xl font-bold text-red-600">{formatCurrency(payment.balance)}</p>
          </div>
          <div className="p-4 bg-amber-50 rounded-lg">
            <p className="text-sm text-amber-600">Late Fee</p>
            <p className="text-xl font-bold text-amber-600">
              {payment.late_fee ? formatCurrency(payment.late_fee) : '-'}
            </p>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Due Date</p>
            <p className="font-medium text-gray-900">
              {format(parseISO(payment.due_date), 'MMMM d, yyyy')}
            </p>
          </div>
          {payment.paid_date && (
            <div>
              <p className="text-sm text-gray-500">Paid Date</p>
              <p className="font-medium text-gray-900">
                {format(parseISO(payment.paid_date), 'MMMM d, yyyy')}
              </p>
            </div>
          )}
          <div>
            <p className="text-sm text-gray-500">Days Late</p>
            <p className={`font-medium ${payment.days_late > 0 ? 'text-red-600' : 'text-gray-900'}`}>
              {payment.days_late > 0 ? `${payment.days_late} days` : 'On time'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Auto-Pay</p>
            <p className="font-medium text-gray-900">
              {payment.auto_pay_enabled ? 'Enabled' : 'Disabled'}
            </p>
          </div>
        </div>

        {/* Contact */}
        <div className="p-4 border rounded-lg">
          <h4 className="font-medium text-gray-900 mb-3">Contact Information</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Mail className="text-gray-400" size={16} />
              <a href={`mailto:${payment.contact.email}`} className="text-blue-600 hover:underline">
                {payment.contact.email}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="text-gray-400" size={16} />
              <a href={`tel:${payment.contact.phone}`} className="text-blue-600 hover:underline">
                {payment.contact.phone}
              </a>
            </div>
          </div>
        </div>

        {/* Payment History */}
        {payment.payment_history.length > 0 && (
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Payment History</h4>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Date</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Type</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Method</th>
                    <th className="px-4 py-2 text-right text-sm font-medium text-gray-500">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {payment.payment_history.map(record => (
                    <tr key={record.id}>
                      <td className="px-4 py-2 text-sm text-gray-900">
                        {format(parseISO(record.date), 'MMM d, yyyy')}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-600 capitalize">{record.type}</td>
                      <td className="px-4 py-2 text-sm text-gray-600 capitalize">
                        {record.method.replace('_', ' ')}
                      </td>
                      <td className="px-4 py-2 text-sm text-right font-medium text-emerald-600">
                        {formatCurrency(record.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between pt-4 border-t">
          <div className="flex items-center gap-2">
            {payment.late_fee_applied && (
              <button
                onClick={onWaiveLateFee}
                className="px-4 py-2 text-amber-600 hover:bg-amber-50 rounded-lg"
              >
                Waive Late Fee
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Close
            </button>
            {payment.balance > 0 && (
              <button
                onClick={onRecordPayment}
                className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
              >
                <DollarSign size={18} />
                Record Payment
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default RentCollectionDashboard;
