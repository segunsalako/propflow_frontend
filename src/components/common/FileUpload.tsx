// FileUpload Component
// src/components/common/FileUpload.tsx

import React, { useCallback, useState } from 'react';
import { useDropzone, Accept } from 'react-dropzone';
import {
  Upload,
  File,
  FileText,
  Image,
  X,
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { formatBytes } from '../../utils/formatters';

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  progress?: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

export interface FileUploadProps {
  accept?: Accept;
  maxFiles?: number;
  maxSize?: number;
  multiple?: boolean;
  disabled?: boolean;
  value?: UploadedFile[];
  onChange?: (files: UploadedFile[]) => void;
  onUpload?: (file: File) => Promise<{ url: string; id: string }>;
  showPreview?: boolean;
  previewType?: 'list' | 'grid';
  label?: string;
  description?: string;
  error?: string;
  className?: string;
}

const getFileIcon = (type: string) => {
  if (type.startsWith('image/')) return Image;
  if (type.includes('pdf') || type.includes('document')) return FileText;
  return File;
};

export const FileUpload: React.FC<FileUploadProps> = ({
  accept,
  maxFiles = 10,
  maxSize = 10 * 1024 * 1024, // 10MB
  multiple = true,
  disabled = false,
  value = [],
  onChange,
  onUpload,
  showPreview = true,
  previewType = 'list',
  label,
  description,
  error,
  className = ''
}) => {
  const [files, setFiles] = useState<UploadedFile[]>(value);

  const processFile = async (file: File): Promise<UploadedFile> => {
    const uploadedFile: UploadedFile = {
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'pending'
    };

    // Create preview for images
    if (file.type.startsWith('image/')) {
      uploadedFile.url = URL.createObjectURL(file);
    }

    return uploadedFile;
  };

  const uploadFile = async (file: File, uploadedFile: UploadedFile) => {
    if (!onUpload) {
      // If no upload handler, just mark as success
      return { ...uploadedFile, status: 'success' as const };
    }

    try {
      // Update status to uploading
      setFiles(prev => prev.map(f => 
        f.id === uploadedFile.id ? { ...f, status: 'uploading' as const } : f
      ));

      const result = await onUpload(file);
      
      return {
        ...uploadedFile,
        url: result.url,
        id: result.id,
        status: 'success' as const
      };
    } catch (err: any) {
      return {
        ...uploadedFile,
        status: 'error' as const,
        error: err.message || 'Upload failed'
      };
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (disabled) return;

    // Process new files
    const newFiles = await Promise.all(
      acceptedFiles.map(processFile)
    );

    const allFiles = [...files, ...newFiles].slice(0, maxFiles);
    setFiles(allFiles);
    onChange?.(allFiles);

    // Upload files
    if (onUpload) {
      const uploadResults = await Promise.all(
        acceptedFiles.map((file, index) => uploadFile(file, newFiles[index]))
      );

      const updatedFiles = [...files, ...uploadResults].slice(0, maxFiles);
      setFiles(updatedFiles);
      onChange?.(updatedFiles);
    }
  }, [files, maxFiles, disabled, onChange, onUpload]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept,
    maxFiles: maxFiles - files.length,
    maxSize,
    multiple,
    disabled
  });

  const removeFile = (id: string) => {
    const file = files.find(f => f.id === id);
    if (file?.url && file.type.startsWith('image/')) {
      URL.revokeObjectURL(file.url);
    }
    const newFiles = files.filter(f => f.id !== id);
    setFiles(newFiles);
    onChange?.(newFiles);
  };

  const canAddMore = files.length < maxFiles;

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}

      {canAddMore && (
        <div
          {...getRootProps()}
          className={`
            relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition
            ${isDragActive && !isDragReject ? 'border-violet-500 bg-violet-50' : ''}
            ${isDragReject ? 'border-red-500 bg-red-50' : ''}
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-violet-400 hover:bg-gray-50'}
            ${error ? 'border-red-300' : 'border-gray-300'}
          `}
        >
          <input {...getInputProps()} />
          <Upload className={`mx-auto mb-4 ${isDragActive ? 'text-violet-500' : 'text-gray-400'}`} size={40} />
          {isDragActive ? (
            <p className="text-violet-600 font-medium">Drop files here...</p>
          ) : (
            <>
              <p className="text-gray-600 font-medium">
                Drag & drop files here, or click to select
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {description || `Max ${maxFiles} files, up to ${formatBytes(maxSize)} each`}
              </p>
            </>
          )}
        </div>
      )}

      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}

      {/* File List/Grid */}
      {showPreview && files.length > 0 && (
        <div className={`mt-4 ${previewType === 'grid' ? 'grid grid-cols-4 gap-4' : 'space-y-2'}`}>
          {files.map(file => {
            const FileIcon = getFileIcon(file.type);
            
            if (previewType === 'grid') {
              return (
                <div key={file.id} className="relative group">
                  <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 border">
                    {file.type.startsWith('image/') && file.url ? (
                      <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FileIcon className="text-gray-400" size={32} />
                      </div>
                    )}
                    {file.status === 'uploading' && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <Loader2 className="animate-spin text-white" size={24} />
                      </div>
                    )}
                    {file.status === 'error' && (
                      <div className="absolute inset-0 bg-red-500/80 flex items-center justify-center">
                        <AlertCircle className="text-white" size={24} />
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => removeFile(file.id)}
                    className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition"
                  >
                    <X size={14} />
                  </button>
                  <p className="text-xs text-gray-500 mt-1 truncate">{file.name}</p>
                </div>
              );
            }

            return (
              <div
                key={file.id}
                className={`flex items-center gap-3 p-3 rounded-lg border ${
                  file.status === 'error' ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-white'
                }`}
              >
                <div className={`p-2 rounded-lg ${file.status === 'error' ? 'bg-red-100' : 'bg-gray-100'}`}>
                  <FileIcon className={file.status === 'error' ? 'text-red-500' : 'text-gray-500'} size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{file.name}</p>
                  <p className="text-sm text-gray-500">
                    {formatBytes(file.size)}
                    {file.error && <span className="text-red-600 ml-2">{file.error}</span>}
                  </p>
                  {file.status === 'uploading' && file.progress !== undefined && (
                    <div className="mt-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-violet-500 transition-all"
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {file.status === 'uploading' && (
                    <Loader2 className="animate-spin text-violet-500" size={18} />
                  )}
                  {file.status === 'success' && (
                    <CheckCircle className="text-emerald-500" size={18} />
                  )}
                  {file.status === 'error' && (
                    <AlertCircle className="text-red-500" size={18} />
                  )}
                  <button
                    onClick={() => removeFile(file.id)}
                    className="p-1 text-gray-400 hover:text-red-500 rounded"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
