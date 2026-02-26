// Import Utility Component
// src/features/settings/ImportUtility.tsx

import React, { useState, useCallback, useRef } from 'react';
import {
  Upload,
  FileText,
  Download,
  Check,
  X,
  AlertTriangle,
  Loader2,
  ChevronRight,
  Table,
  Building,
  Users,
  DollarSign,
  FileSpreadsheet,
  HelpCircle,
  RefreshCw
} from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface ImportType {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  template_url: string;
  required_fields: string[];
  optional_fields: string[];
}

interface ImportPreview {
  total_rows: number;
  valid_rows: number;
  invalid_rows: number;
  errors: Array<{
    row: number;
    field: string;
    message: string;
  }>;
  warnings: Array<{
    row: number;
    field: string;
    message: string;
  }>;
  preview_data: Array<Record<string, any>>;
}

interface ImportResult {
  success: boolean;
  imported_count: number;
  skipped_count: number;
  error_count: number;
  details: Array<{
    row: number;
    status: 'success' | 'skipped' | 'error';
    message?: string;
  }>;
}

const importTypes: ImportType[] = [
  {
    id: 'properties',
    name: 'Properties',
    description: 'Import property listings with units',
    icon: Building,
    template_url: '/api/import/templates/properties.xlsx',
    required_fields: ['name', 'address', 'city', 'state', 'zip'],
    optional_fields: ['type', 'units', 'year_built', 'square_feet', 'description']
  },
  {
    id: 'tenants',
    name: 'Tenants',
    description: 'Import tenant information',
    icon: Users,
    template_url: '/api/import/templates/tenants.xlsx',
    required_fields: ['first_name', 'last_name', 'email'],
    optional_fields: ['phone', 'date_of_birth', 'ssn', 'emergency_contact']
  },
  {
    id: 'payments',
    name: 'Payments',
    description: 'Import historical payment records',
    icon: DollarSign,
    template_url: '/api/import/templates/payments.xlsx',
    required_fields: ['tenant_id', 'amount', 'date', 'type'],
    optional_fields: ['reference_number', 'notes', 'payment_method']
  },
  {
    id: 'units',
    name: 'Units',
    description: 'Import unit details for properties',
    icon: Table,
    template_url: '/api/import/templates/units.xlsx',
    required_fields: ['property_id', 'unit_number', 'bedrooms', 'bathrooms', 'rent'],
    optional_fields: ['square_feet', 'status', 'amenities', 'description']
  }
];

const importApi = {
  uploadFile: async (type: string, file: File): Promise<ImportPreview> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post(`/import/${type}/preview`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },
  confirmImport: async (type: string, file: File, options: { skip_errors: boolean }): Promise<ImportResult> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('options', JSON.stringify(options));
    const response = await apiClient.post(`/import/${type}/execute`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }
};

export const ImportUtility: React.FC = () => {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<'select' | 'upload' | 'preview' | 'result'>('select');
  const [selectedType, setSelectedType] = useState<ImportType | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [skipErrors, setSkipErrors] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const handleTypeSelect = (type: ImportType) => {
    setSelectedType(type);
    setStep('upload');
  };

  const handleFileUpload = useCallback(async (file: File) => {
    if (!selectedType) return;

    const allowedTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(csv|xlsx|xls)$/i)) {
      showToast('Please upload a CSV or Excel file', 'error');
      return;
    }

    setUploadedFile(file);
    setLoading(true);

    try {
      const previewData = await importApi.uploadFile(selectedType.id, file);
      setPreview(previewData);
      setStep('preview');
    } catch (error) {
      showToast('Failed to process file', 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedType, showToast]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  }, [handleFileUpload]);

  const handleImport = async () => {
    if (!selectedType || !uploadedFile) return;

    setLoading(true);

    try {
      const importResult = await importApi.confirmImport(selectedType.id, uploadedFile, {
        skip_errors: skipErrors
      });
      setResult(importResult);
      setStep('result');
      
      if (importResult.success) {
        showToast(`Successfully imported ${importResult.imported_count} records`, 'success');
      }
    } catch (error) {
      showToast('Import failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const resetWizard = () => {
    setStep('select');
    setSelectedType(null);
    setUploadedFile(null);
    setPreview(null);
    setResult(null);
    setSkipErrors(true);
  };

  const downloadTemplate = (type: ImportType) => {
    window.open(type.template_url, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Import Data</h2>
          <p className="text-gray-500 mt-1">Bulk import data from CSV or Excel files</p>
        </div>
        {step !== 'select' && (
          <button
            onClick={resetWizard}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg flex items-center gap-2"
          >
            <RefreshCw size={18} />
            Start Over
          </button>
        )}
      </div>

      {/* Progress Steps */}
      <div className="flex items-center gap-4">
        {['Select Type', 'Upload File', 'Preview', 'Import'].map((label, index) => {
          const stepIndex = index;
          const currentStepIndex = ['select', 'upload', 'preview', 'result'].indexOf(step);
          const isActive = stepIndex === currentStepIndex;
          const isCompleted = stepIndex < currentStepIndex;

          return (
            <React.Fragment key={label}>
              <div className="flex items-center gap-2">
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                  ${isCompleted ? 'bg-emerald-500 text-white' :
                    isActive ? 'bg-violet-600 text-white' :
                    'bg-gray-200 text-gray-500'}
                `}>
                  {isCompleted ? <Check size={16} /> : stepIndex + 1}
                </div>
                <span className={`text-sm ${isActive ? 'font-medium text-gray-900' : 'text-gray-500'}`}>
                  {label}
                </span>
              </div>
              {index < 3 && (
                <div className={`flex-1 h-0.5 ${stepIndex < currentStepIndex ? 'bg-emerald-500' : 'bg-gray-200'}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Step Content */}
      {step === 'select' && (
        <div className="grid grid-cols-2 gap-4">
          {importTypes.map(type => {
            const Icon = type.icon;
            return (
              <button
                key={type.id}
                onClick={() => handleTypeSelect(type)}
                className="bg-white rounded-xl shadow-sm p-6 text-left hover:shadow-md transition group"
              >
                <div className="flex items-start justify-between">
                  <div className="p-3 bg-violet-100 rounded-xl">
                    <Icon className="text-violet-600" size={24} />
                  </div>
                  <ChevronRight className="text-gray-300 group-hover:text-violet-600 transition" size={20} />
                </div>
                <h3 className="font-semibold text-gray-900 mt-4">{type.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{type.description}</p>
                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadTemplate(type);
                    }}
                    className="text-xs text-violet-600 hover:text-violet-700 flex items-center gap-1"
                  >
                    <Download size={12} />
                    Download Template
                  </button>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {step === 'upload' && selectedType && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          {/* Type Info */}
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg mb-6">
            <selectedType.icon className="text-violet-600" size={24} />
            <div>
              <h3 className="font-semibold text-gray-900">{selectedType.name} Import</h3>
              <p className="text-sm text-gray-500">{selectedType.description}</p>
            </div>
            <button
              onClick={() => downloadTemplate(selectedType)}
              className="ml-auto px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center gap-2"
            >
              <Download size={16} />
              Download Template
            </button>
          </div>

          {/* Required Fields */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <HelpCircle className="text-gray-400" size={16} />
              <span className="text-sm font-medium text-gray-700">Required Fields</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedType.required_fields.map(field => (
                <code key={field} className="px-2 py-1 bg-red-50 text-red-600 rounded text-xs">
                  {field}*
                </code>
              ))}
              {selectedType.optional_fields.map(field => (
                <code key={field} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                  {field}
                </code>
              ))}
            </div>
          </div>

          {/* File Upload */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
            className="hidden"
          />
          
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`
              border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition
              ${isDragging ? 'border-violet-500 bg-violet-50' : 'border-gray-300 hover:border-gray-400'}
              ${loading ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            {loading ? (
              <Loader2 className="mx-auto text-violet-600 animate-spin mb-4" size={40} />
            ) : (
              <FileSpreadsheet className="mx-auto text-gray-400 mb-4" size={40} />
            )}
            <p className="font-medium text-gray-700">
              {loading ? 'Processing file...' : 'Drop your file here or click to browse'}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Supports CSV, XLS, and XLSX files
            </p>
          </div>
        </div>
      )}

      {step === 'preview' && preview && selectedType && (
        <div className="space-y-6">
          {/* Summary */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white rounded-xl shadow-sm p-4">
              <p className="text-2xl font-bold text-gray-900">{preview.total_rows}</p>
              <p className="text-sm text-gray-500">Total Rows</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4">
              <p className="text-2xl font-bold text-emerald-600">{preview.valid_rows}</p>
              <p className="text-sm text-gray-500">Valid Rows</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4">
              <p className="text-2xl font-bold text-red-600">{preview.invalid_rows}</p>
              <p className="text-sm text-gray-500">Invalid Rows</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4">
              <p className="text-2xl font-bold text-amber-600">{preview.warnings.length}</p>
              <p className="text-sm text-gray-500">Warnings</p>
            </div>
          </div>

          {/* Errors */}
          {preview.errors.length > 0 && (
            <div className="bg-red-50 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <X className="text-red-600" size={20} />
                <h3 className="font-semibold text-red-900">Errors ({preview.errors.length})</h3>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {preview.errors.map((error, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <Badge className="bg-red-100 text-red-700" size="sm">Row {error.row}</Badge>
                    <span className="text-red-700">{error.field}: {error.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warnings */}
          {preview.warnings.length > 0 && (
            <div className="bg-amber-50 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="text-amber-600" size={20} />
                <h3 className="font-semibold text-amber-900">Warnings ({preview.warnings.length})</h3>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {preview.warnings.map((warning, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <Badge className="bg-amber-100 text-amber-700" size="sm">Row {warning.row}</Badge>
                    <span className="text-amber-700">{warning.field}: {warning.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Data Preview */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b">
              <h3 className="font-semibold text-gray-900">Data Preview</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {preview.preview_data[0] && Object.keys(preview.preview_data[0]).map(key => (
                      <th key={key} className="px-4 py-3 text-left font-medium text-gray-500">
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {preview.preview_data.slice(0, 5).map((row, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      {Object.values(row).map((value, i) => (
                        <td key={i} className="px-4 py-3 text-gray-900">
                          {String(value || '-')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {preview.preview_data.length > 5 && (
              <div className="p-3 text-center text-sm text-gray-500 bg-gray-50">
                Showing 5 of {preview.preview_data.length} rows
              </div>
            )}
          </div>

          {/* Import Options */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Import Options</h3>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={skipErrors}
                onChange={(e) => setSkipErrors(e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
              />
              <div>
                <p className="font-medium text-gray-900">Skip rows with errors</p>
                <p className="text-sm text-gray-500">Import valid rows and skip invalid ones</p>
              </div>
            </label>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <button
              onClick={() => setStep('upload')}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
            >
              Back
            </button>
            <button
              onClick={handleImport}
              disabled={loading || preview.valid_rows === 0}
              className="px-6 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <Loader2 size={18} className="animate-spin" />}
              Import {preview.valid_rows} Records
            </button>
          </div>
        </div>
      )}

      {step === 'result' && result && (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center">
          <div className={`w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center ${
            result.success ? 'bg-emerald-100' : 'bg-red-100'
          }`}>
            {result.success ? (
              <Check className="text-emerald-600" size={32} />
            ) : (
              <X className="text-red-600" size={32} />
            )}
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {result.success ? 'Import Complete!' : 'Import Failed'}
          </h2>

          <div className="flex items-center justify-center gap-8 mt-6">
            <div>
              <p className="text-3xl font-bold text-emerald-600">{result.imported_count}</p>
              <p className="text-sm text-gray-500">Imported</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-amber-600">{result.skipped_count}</p>
              <p className="text-sm text-gray-500">Skipped</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-red-600">{result.error_count}</p>
              <p className="text-sm text-gray-500">Errors</p>
            </div>
          </div>

          <div className="mt-8">
            <button
              onClick={resetWizard}
              className="px-6 py-3 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
            >
              Import More Data
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImportUtility;
