// Data Export Component
// src/features/settings/DataExport.tsx

import React, { useState, useEffect } from 'react';
import {
  Download,
  FileText,
  Building,
  Users,
  DollarSign,
  Wrench,
  Calendar,
  Loader2,
  Check,
  Clock,
  AlertTriangle,
  RefreshCw,
  Archive,
  Shield
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface ExportJob {
  id: string;
  type: 'full' | 'partial';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  categories: string[];
  created_at: string;
  completed_at?: string;
  download_url?: string;
  expires_at?: string;
  file_size?: number;
  error?: string;
}

interface ExportCategory {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  recordCount?: number;
}

const exportCategories: ExportCategory[] = [
  { 
    id: 'properties', 
    name: 'Properties', 
    description: 'Property details, units, amenities, and photos',
    icon: Building 
  },
  { 
    id: 'tenants', 
    name: 'Tenants', 
    description: 'Tenant information, contacts, and history',
    icon: Users 
  },
  { 
    id: 'leases', 
    name: 'Leases', 
    description: 'Lease agreements, terms, and documents',
    icon: FileText 
  },
  { 
    id: 'payments', 
    name: 'Payments', 
    description: 'Payment history, invoices, and receipts',
    icon: DollarSign 
  },
  { 
    id: 'maintenance', 
    name: 'Maintenance', 
    description: 'Work orders, history, and vendor records',
    icon: Wrench 
  },
  { 
    id: 'communications', 
    name: 'Communications', 
    description: 'Messages, emails, and notification history',
    icon: Calendar 
  }
];

const dataExportApi = {
  getExportJobs: async (): Promise<ExportJob[]> => {
    const response = await apiClient.get('/exports');
    return response.data;
  },
  createExport: async (data: { type: 'full' | 'partial'; categories?: string[] }): Promise<ExportJob> => {
    const response = await apiClient.post('/exports', data);
    return response.data;
  },
  getExportStatus: async (id: string): Promise<ExportJob> => {
    const response = await apiClient.get(`/exports/${id}`);
    return response.data;
  },
  deleteExport: async (id: string): Promise<void> => {
    await apiClient.delete(`/exports/${id}`);
  },
  getRecordCounts: async (): Promise<Record<string, number>> => {
    const response = await apiClient.get('/exports/counts');
    return response.data;
  }
};

export const DataExport: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<ExportJob[]>([]);
  const [recordCounts, setRecordCounts] = useState<Record<string, number>>({});
  const [showExportModal, setShowExportModal] = useState(false);
  const [pollingJob, setPollingJob] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  // Poll for job status
  useEffect(() => {
    if (!pollingJob) return;

    const interval = setInterval(async () => {
      try {
        const job = await dataExportApi.getExportStatus(pollingJob);
        setJobs(prev => prev.map(j => j.id === job.id ? job : j));
        
        if (job.status === 'completed' || job.status === 'failed') {
          setPollingJob(null);
          if (job.status === 'completed') {
            showToast('Export completed! Ready for download.', 'success');
          } else {
            showToast('Export failed. Please try again.', 'error');
          }
        }
      } catch (error) {
        console.error('Failed to poll job status');
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [pollingJob, showToast]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [jobsData, countsData] = await Promise.all([
        dataExportApi.getExportJobs(),
        dataExportApi.getRecordCounts()
      ]);
      setJobs(jobsData);
      setRecordCounts(countsData);
    } catch (error) {
      showToast('Failed to load export data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteExport = async (id: string) => {
    try {
      await dataExportApi.deleteExport(id);
      setJobs(prev => prev.filter(j => j.id !== id));
      showToast('Export deleted', 'success');
    } catch (error) {
      showToast('Failed to delete export', 'error');
    }
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const statusConfig: Record<string, { color: string; icon: React.ElementType }> = {
    pending: { color: 'bg-gray-100 text-gray-700', icon: Clock },
    processing: { color: 'bg-blue-100 text-blue-700', icon: Loader2 },
    completed: { color: 'bg-emerald-100 text-emerald-700', icon: Check },
    failed: { color: 'bg-red-100 text-red-700', icon: AlertTriangle }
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
          <h2 className="text-xl font-bold text-gray-900">Data Export</h2>
          <p className="text-gray-500 mt-1">Export your data for backup or migration</p>
        </div>
        <button
          onClick={() => setShowExportModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <Download size={18} />
          New Export
        </button>
      </div>

      {/* Privacy Notice */}
      <div className="bg-blue-50 rounded-xl p-4 flex gap-4">
        <Shield className="text-blue-600 flex-shrink-0" size={24} />
        <div>
          <h3 className="font-semibold text-blue-900">Data Privacy</h3>
          <p className="text-sm text-blue-700 mt-1">
            Exports contain sensitive data and are encrypted. Download links expire after 24 hours.
            Ensure you store exported data securely and comply with relevant data protection regulations.
          </p>
        </div>
      </div>

      {/* Recent Exports */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b">
          <h3 className="font-semibold text-gray-900">Export History</h3>
        </div>

        {jobs.length === 0 ? (
          <div className="text-center py-12">
            <Archive className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="font-semibold text-gray-900">No Exports Yet</h3>
            <p className="text-gray-500 mt-1">Create your first data export</p>
          </div>
        ) : (
          <div className="divide-y">
            {jobs.map(job => {
              const StatusIcon = statusConfig[job.status].icon;
              
              return (
                <div key={job.id} className="p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gray-100 rounded-lg">
                      <Archive className="text-gray-600" size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <p className="font-medium text-gray-900">
                          {job.type === 'full' ? 'Full Export' : 'Partial Export'}
                        </p>
                        <Badge className={statusConfig[job.status].color}>
                          <StatusIcon 
                            size={14} 
                            className={`mr-1 ${job.status === 'processing' ? 'animate-spin' : ''}`} 
                          />
                          {job.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                        <span>
                          Created {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                        </span>
                        {job.file_size && (
                          <span>{formatFileSize(job.file_size)}</span>
                        )}
                        {job.categories && job.type === 'partial' && (
                          <span>{job.categories.length} categories</span>
                        )}
                      </div>
                      {job.expires_at && job.status === 'completed' && (
                        <p className="text-xs text-amber-600 mt-1">
                          Expires {format(new Date(job.expires_at), 'MMM d, yyyy h:mm a')}
                        </p>
                      )}
                      {job.error && (
                        <p className="text-xs text-red-600 mt-1">{job.error}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {job.status === 'completed' && job.download_url && (
                      <a
                        href={job.download_url}
                        download
                        className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
                      >
                        <Download size={18} />
                        Download
                      </a>
                    )}
                    {job.status === 'failed' && (
                      <button
                        onClick={() => setShowExportModal(true)}
                        className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
                      >
                        <RefreshCw size={18} />
                        Retry
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteExport(job.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <AlertTriangle size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Export Modal */}
      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        recordCounts={recordCounts}
        onExportCreated={(job) => {
          setJobs(prev => [job, ...prev]);
          setPollingJob(job.id);
          setShowExportModal(false);
        }}
      />
    </div>
  );
};

// Export Modal
interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  recordCounts: Record<string, number>;
  onExportCreated: (job: ExportJob) => void;
}

const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  recordCounts,
  onExportCreated
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [exportType, setExportType] = useState<'full' | 'partial'>('full');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const toggleCategory = (id: string) => {
    setSelectedCategories(prev =>
      prev.includes(id)
        ? prev.filter(c => c !== id)
        : [...prev, id]
    );
  };

  const handleExport = async () => {
    if (exportType === 'partial' && selectedCategories.length === 0) {
      showToast('Please select at least one category', 'error');
      return;
    }

    try {
      setLoading(true);
      const job = await dataExportApi.createExport({
        type: exportType,
        categories: exportType === 'partial' ? selectedCategories : undefined
      });
      showToast('Export started. This may take a few minutes.', 'success');
      onExportCreated(job);
    } catch (error) {
      showToast('Failed to start export', 'error');
    } finally {
      setLoading(false);
    }
  };

  const totalRecords = exportType === 'full'
    ? Object.values(recordCounts).reduce((a, b) => a + b, 0)
    : selectedCategories.reduce((total, cat) => total + (recordCounts[cat] || 0), 0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export Data" size="lg">
      <div className="space-y-6">
        {/* Export Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Export Type
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setExportType('full')}
              className={`p-4 border-2 rounded-xl text-left transition ${
                exportType === 'full'
                  ? 'border-violet-500 bg-violet-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className="font-semibold text-gray-900">Full Export</p>
              <p className="text-sm text-gray-500 mt-1">
                Export all your data including properties, tenants, leases, and more
              </p>
            </button>
            <button
              onClick={() => setExportType('partial')}
              className={`p-4 border-2 rounded-xl text-left transition ${
                exportType === 'partial'
                  ? 'border-violet-500 bg-violet-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className="font-semibold text-gray-900">Selective Export</p>
              <p className="text-sm text-gray-500 mt-1">
                Choose specific categories to export
              </p>
            </button>
          </div>
        </div>

        {/* Category Selection */}
        {exportType === 'partial' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Categories
            </label>
            <div className="grid grid-cols-2 gap-3">
              {exportCategories.map(category => {
                const Icon = category.icon;
                const isSelected = selectedCategories.includes(category.id);
                const count = recordCounts[category.id] || 0;

                return (
                  <button
                    key={category.id}
                    onClick={() => toggleCategory(category.id)}
                    className={`p-4 border rounded-lg text-left transition ${
                      isSelected
                        ? 'border-violet-500 bg-violet-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${isSelected ? 'bg-violet-100' : 'bg-gray-100'}`}>
                        <Icon size={18} className={isSelected ? 'text-violet-600' : 'text-gray-500'} />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{category.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{category.description}</p>
                        <p className="text-xs text-gray-400 mt-1">{count.toLocaleString()} records</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Summary */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Total records to export:</span>
            <span className="font-semibold text-gray-900">{totalRecords.toLocaleString()}</span>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Export will be available for download for 24 hours
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={loading || (exportType === 'partial' && selectedCategories.length === 0)}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Start Export
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DataExport;
