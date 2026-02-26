// Utility Bill Management Page
// src/features/utilities/UtilityBillsPage.tsx

import React, { useState, useEffect } from 'react';
import {
  Zap,
  Droplets,
  Flame,
  Trash2,
  Wifi,
  Search,
  Plus,
  Filter,
  Upload,
  Download,
  Calendar,
  Building,
  DollarSign,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  ChevronRight,
  Loader2,
  MoreVertical,
  Edit,
  Eye
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { utilitiesApi, UtilityBill, UtilitySummary } from '../../api/utilitiesApi';
import { formatCurrency } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';
import { DateRangePicker, DateRange } from '../../components/common/DateRangePicker';
import { BarChart, LineChart } from '../../components/charts';

const utilityIcons: Record<string, React.ElementType> = {
  electric: Zap,
  water: Droplets,
  gas: Flame,
  trash: Trash2,
  sewer: Droplets,
  internet: Wifi
};

const utilityColors: Record<string, string> = {
  electric: 'text-amber-600 bg-amber-100',
  water: 'text-blue-600 bg-blue-100',
  gas: 'text-orange-600 bg-orange-100',
  trash: 'text-gray-600 bg-gray-100',
  sewer: 'text-cyan-600 bg-cyan-100',
  internet: 'text-violet-600 bg-violet-100'
};

const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
  pending: { color: 'text-amber-700', bg: 'bg-amber-100', label: 'Pending' },
  paid: { color: 'text-emerald-700', bg: 'bg-emerald-100', label: 'Paid' },
  overdue: { color: 'text-red-700', bg: 'bg-red-100', label: 'Overdue' },
  allocated: { color: 'text-blue-700', bg: 'bg-blue-100', label: 'Allocated' }
};

export const UtilityBillsPage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [bills, setBills] = useState<UtilityBill[]>([]);
  const [summary, setSummary] = useState<UtilitySummary | null>(null);
  const [trendData, setTrendData] = useState<any[]>([]);
  
  // Filters
  const [search, setSearch] = useState('');
  const [selectedProperty, setSelectedProperty] = useState('');
  const [selectedUtilityType, setSelectedUtilityType] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: startOfMonth(subMonths(new Date(), 2)),
    endDate: endOfMonth(new Date())
  });
  
  const [properties, setProperties] = useState<{ id: string; name: string }[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedBill, setSelectedBill] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [selectedProperty, selectedUtilityType, selectedStatus, dateRange]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [billsData, summaryData, trendsData, propertiesData] = await Promise.all([
        utilitiesApi.getBills({
          property_id: selectedProperty,
          utility_type: selectedUtilityType,
          status: selectedStatus,
          start_date: dateRange.startDate?.toISOString(),
          end_date: dateRange.endDate?.toISOString()
        }),
        utilitiesApi.getSummary({
          property_id: selectedProperty,
          start_date: dateRange.startDate?.toISOString(),
          end_date: dateRange.endDate?.toISOString()
        }),
        utilitiesApi.getTrends({ property_id: selectedProperty }),
        utilitiesApi.getProperties()
      ]);
      
      setBills(billsData.bills);
      setSummary(summaryData);
      setTrendData(trendsData);
      setProperties(propertiesData);
    } catch (error) {
      showToast('Failed to load utility data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async (billId: string) => {
    try {
      await utilitiesApi.markBillPaid(billId);
      showToast('Bill marked as paid', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to update bill', 'error');
    }
  };

  const handleAllocateCharges = async (billId: string) => {
    try {
      await utilitiesApi.allocateBill(billId);
      showToast('Charges allocated to tenants', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to allocate charges', 'error');
    }
  };

  const filteredBills = bills.filter(bill => {
    if (search) {
      const searchLower = search.toLowerCase();
      return (
        bill.property_name?.toLowerCase().includes(searchLower) ||
        bill.utility_type.toLowerCase().includes(searchLower) ||
        bill.account_number?.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Utility Bills</h1>
            <p className="text-gray-500 mt-1">Track and manage property utility expenses</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2">
              <Upload size={18} />
              Import Bills
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
            >
              <Plus size={18} />
              Add Bill
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-5 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Total Bills</span>
                <DollarSign className="text-gray-400" size={18} />
              </div>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.total_amount)}</p>
              <p className="text-xs text-gray-400 mt-1">{summary.total_count} bills</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Pending</span>
                <Clock className="text-amber-500" size={18} />
              </div>
              <p className="text-2xl font-bold text-amber-600">{formatCurrency(summary.pending_amount)}</p>
              <p className="text-xs text-gray-400 mt-1">{summary.pending_count} bills</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Overdue</span>
                <AlertTriangle className="text-red-500" size={18} />
              </div>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(summary.overdue_amount)}</p>
              <p className="text-xs text-gray-400 mt-1">{summary.overdue_count} bills</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">Paid</span>
                <CheckCircle className="text-emerald-500" size={18} />
              </div>
              <p className="text-2xl font-bold text-emerald-600">{formatCurrency(summary.paid_amount)}</p>
              <p className="text-xs text-gray-400 mt-1">{summary.paid_count} bills</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">vs Last Period</span>
                {summary.change_percent >= 0 ? (
                  <TrendingUp className="text-red-500" size={18} />
                ) : (
                  <TrendingDown className="text-emerald-500" size={18} />
                )}
              </div>
              <p className={`text-2xl font-bold ${summary.change_percent >= 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                {summary.change_percent >= 0 ? '+' : ''}{summary.change_percent.toFixed(1)}%
              </p>
              <p className="text-xs text-gray-400 mt-1">{formatCurrency(Math.abs(summary.change_amount))} {summary.change_percent >= 0 ? 'increase' : 'decrease'}</p>
            </div>
          </div>
        )}

        {/* Trends Chart */}
        {trendData.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h2 className="font-semibold text-gray-900 mb-4">Utility Cost Trends</h2>
            <LineChart
              data={trendData}
              lines={[
                { dataKey: 'electric', name: 'Electric', color: '#f59e0b' },
                { dataKey: 'water', name: 'Water', color: '#3b82f6' },
                { dataKey: 'gas', name: 'Gas', color: '#f97316' },
                { dataKey: 'total', name: 'Total', color: '#7c3aed', dashed: true }
              ]}
              xAxisKey="month"
              height={250}
              formatYAxis={(v) => `$${v}`}
              formatTooltip={(v) => formatCurrency(v)}
            />
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bills..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
              />
            </div>
            <select
              value={selectedProperty}
              onChange={(e) => setSelectedProperty(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">All Properties</option>
              {properties.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <select
              value={selectedUtilityType}
              onChange={(e) => setSelectedUtilityType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">All Types</option>
              <option value="electric">Electric</option>
              <option value="water">Water</option>
              <option value="gas">Gas</option>
              <option value="trash">Trash</option>
              <option value="sewer">Sewer</option>
              <option value="internet">Internet</option>
            </select>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="allocated">Allocated</option>
            </select>
            <DateRangePicker
              value={dateRange}
              onChange={setDateRange}
              className="w-64"
            />
          </div>
        </div>

        {/* Bills Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-violet-600" size={32} />
            </div>
          ) : filteredBills.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto text-gray-300 mb-4" size={48} />
              <p className="text-gray-500">No utility bills found</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Utility</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Property</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredBills.map(bill => {
                  const Icon = utilityIcons[bill.utility_type] || Zap;
                  const colorClass = utilityColors[bill.utility_type] || utilityColors.electric;
                  const status = statusConfig[bill.status] || statusConfig.pending;

                  return (
                    <tr key={bill.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${colorClass}`}>
                            <Icon size={18} />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 capitalize">{bill.utility_type}</p>
                            {bill.account_number && (
                              <p className="text-xs text-gray-500">Acct: {bill.account_number}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{bill.property_name}</p>
                        {bill.unit_number && (
                          <p className="text-xs text-gray-500">Unit {bill.unit_number}</p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-900">
                          {format(new Date(bill.service_start), 'MMM d')} - {format(new Date(bill.service_end), 'MMM d, yyyy')}
                        </p>
                        {bill.usage && (
                          <p className="text-xs text-gray-500">{bill.usage} {bill.usage_unit}</p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900">{formatCurrency(bill.amount)}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-900">
                          {format(new Date(bill.due_date), 'MMM d, yyyy')}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded ${status.bg} ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {bill.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleMarkPaid(bill.id)}
                                className="px-2 py-1 text-xs text-emerald-600 hover:bg-emerald-50 rounded"
                              >
                                Mark Paid
                              </button>
                              {bill.is_shared && (
                                <button
                                  onClick={() => handleAllocateCharges(bill.id)}
                                  className="px-2 py-1 text-xs text-violet-600 hover:bg-violet-50 rounded"
                                >
                                  Allocate
                                </button>
                              )}
                            </>
                          )}
                          <div className="relative">
                            <button
                              onClick={() => setSelectedBill(selectedBill === bill.id ? null : bill.id)}
                              className="p-1 text-gray-400 hover:text-gray-600 rounded"
                            >
                              <MoreVertical size={16} />
                            </button>
                            {selectedBill === bill.id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setSelectedBill(null)} />
                                <div className="absolute right-0 top-full mt-1 w-36 bg-white rounded-lg shadow-lg border z-20 py-1">
                                  <button className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 w-full">
                                    <Eye size={14} />
                                    View Details
                                  </button>
                                  <button className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 w-full">
                                    <Edit size={14} />
                                    Edit
                                  </button>
                                  <button className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 w-full">
                                    <Trash2 size={14} />
                                    Delete
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default UtilityBillsPage;
