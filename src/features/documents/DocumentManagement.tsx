// Document Management System Component
// src/features/documents/DocumentManagement.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Folder,
  FolderOpen,
  Upload,
  Download,
  Trash2,
  Search,
  Filter,
  Grid,
  List,
  MoreVertical,
  Eye,
  Edit,
  Share2,
  Star,
  Clock,
  User,
  Building,
  ChevronRight,
  ChevronDown,
  Plus,
  File,
  Image,
  FileSpreadsheet,
  Loader2,
  X,
  Check,
  Link,
  Copy
} from 'lucide-react';
import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  folder_id?: string;
  entity_type?: 'property' | 'tenant' | 'lease' | 'vendor';
  entity_id?: string;
  entity_name?: string;
  uploaded_by: string;
  uploaded_at: string;
  modified_at: string;
  is_starred: boolean;
  tags: string[];
  url: string;
  thumbnail_url?: string;
}

interface Folder {
  id: string;
  name: string;
  parent_id?: string;
  document_count: number;
  created_at: string;
}

interface DocumentUpload {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'complete' | 'error';
}

const documentApi = {
  getDocuments: async (folderId?: string): Promise<Document[]> => {
    const response = await apiClient.get('/documents', { params: { folder_id: folderId } });
    return response.data;
  },
  getFolders: async (parentId?: string): Promise<Folder[]> => {
    const response = await apiClient.get('/documents/folders', { params: { parent_id: parentId } });
    return response.data;
  },
  uploadDocument: async (file: File, folderId?: string, onProgress?: (progress: number) => void): Promise<Document> => {
    const formData = new FormData();
    formData.append('file', file);
    if (folderId) formData.append('folder_id', folderId);
    
    const response = await apiClient.post('/documents', formData, {
      onUploadProgress: (e) => {
        if (e.total && onProgress) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      }
    });
    return response.data;
  },
  deleteDocument: async (id: string): Promise<void> => {
    await apiClient.delete(`/documents/${id}`);
  },
  createFolder: async (name: string, parentId?: string): Promise<Folder> => {
    const response = await apiClient.post('/documents/folders', { name, parent_id: parentId });
    return response.data;
  },
  renameDocument: async (id: string, name: string): Promise<void> => {
    await apiClient.patch(`/documents/${id}`, { name });
  },
  toggleStar: async (id: string): Promise<void> => {
    await apiClient.post(`/documents/${id}/star`);
  },
  getShareLink: async (id: string): Promise<string> => {
    const response = await apiClient.post(`/documents/${id}/share`);
    return response.data.url;
  },
  search: async (query: string): Promise<Document[]> => {
    const response = await apiClient.get('/documents/search', { params: { q: query } });
    return response.data;
  }
};

const fileTypeIcons: Record<string, { icon: React.ElementType; color: string }> = {
  pdf: { icon: FileText, color: 'text-red-500' },
  doc: { icon: FileText, color: 'text-blue-500' },
  docx: { icon: FileText, color: 'text-blue-500' },
  xls: { icon: FileSpreadsheet, color: 'text-emerald-500' },
  xlsx: { icon: FileSpreadsheet, color: 'text-emerald-500' },
  csv: { icon: FileSpreadsheet, color: 'text-emerald-500' },
  jpg: { icon: Image, color: 'text-amber-500' },
  jpeg: { icon: Image, color: 'text-amber-500' },
  png: { icon: Image, color: 'text-amber-500' },
  gif: { icon: Image, color: 'text-amber-500' },
  default: { icon: File, color: 'text-gray-500' }
};

const getFileIcon = (filename: string) => {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  return fileTypeIcons[ext] || fileTypeIcons.default;
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const DocumentManagement: React.FC = () => {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [currentFolder, setCurrentFolder] = useState<string | undefined>();
  const [folderPath, setFolderPath] = useState<{ id?: string; name: string }[]>([{ name: 'All Documents' }]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Document[] | null>(null);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [uploads, setUploads] = useState<DocumentUpload[]>([]);
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState<Document | null>(null);
  const [showShareModal, setShowShareModal] = useState<Document | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameName, setRenameName] = useState('');

  useEffect(() => {
    loadData();
  }, [currentFolder]);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      handleSearch();
    } else {
      setSearchResults(null);
    }
  }, [searchQuery]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [docs, dirs] = await Promise.all([
        documentApi.getDocuments(currentFolder),
        documentApi.getFolders(currentFolder)
      ]);
      setDocuments(docs);
      setFolders(dirs);
    } catch (error) {
      showToast('Failed to load documents', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      const results = await documentApi.search(searchQuery);
      setSearchResults(results);
    } catch (error) {
      showToast('Search failed', 'error');
    }
  };

  const handleFolderClick = (folder: Folder) => {
    setCurrentFolder(folder.id);
    setFolderPath(prev => [...prev, { id: folder.id, name: folder.name }]);
    setSelectedItems(new Set());
  };

  const handleBreadcrumbClick = (index: number) => {
    const path = folderPath.slice(0, index + 1);
    setFolderPath(path);
    setCurrentFolder(path[path.length - 1].id);
    setSelectedItems(new Set());
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files) return;

    const newUploads: DocumentUpload[] = Array.from(files).map(file => ({
      file,
      progress: 0,
      status: 'pending'
    }));

    setUploads(prev => [...prev, ...newUploads]);

    for (let i = 0; i < newUploads.length; i++) {
      const upload = newUploads[i];
      try {
        setUploads(prev => prev.map((u, idx) => 
          idx === prev.length - newUploads.length + i ? { ...u, status: 'uploading' } : u
        ));

        await documentApi.uploadDocument(upload.file, currentFolder, (progress) => {
          setUploads(prev => prev.map((u, idx) =>
            idx === prev.length - newUploads.length + i ? { ...u, progress } : u
          ));
        });

        setUploads(prev => prev.map((u, idx) =>
          idx === prev.length - newUploads.length + i ? { ...u, status: 'complete', progress: 100 } : u
        ));
      } catch (error) {
        setUploads(prev => prev.map((u, idx) =>
          idx === prev.length - newUploads.length + i ? { ...u, status: 'error' } : u
        ));
      }
    }

    loadData();
    setTimeout(() => setUploads([]), 3000);
  };

  const handleDelete = async (doc: Document) => {
    if (!confirm(`Delete "${doc.name}"?`)) return;
    
    try {
      await documentApi.deleteDocument(doc.id);
      showToast('Document deleted', 'success');
      loadData();
    } catch (error) {
      showToast('Failed to delete', 'error');
    }
  };

  const handleToggleStar = async (doc: Document) => {
    try {
      await documentApi.toggleStar(doc.id);
      setDocuments(prev => prev.map(d => 
        d.id === doc.id ? { ...d, is_starred: !d.is_starred } : d
      ));
    } catch (error) {
      showToast('Failed to update', 'error');
    }
  };

  const handleRename = async (doc: Document) => {
    if (!renameName.trim() || renameName === doc.name) {
      setRenaming(null);
      return;
    }

    try {
      await documentApi.renameDocument(doc.id, renameName);
      loadData();
      setRenaming(null);
    } catch (error) {
      showToast('Failed to rename', 'error');
    }
  };

  const handleCreateFolder = async (name: string) => {
    try {
      await documentApi.createFolder(name, currentFolder);
      showToast('Folder created', 'success');
      setShowNewFolderModal(false);
      loadData();
    } catch (error) {
      showToast('Failed to create folder', 'error');
    }
  };

  const displayedDocuments = searchResults || documents;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
          <p className="text-gray-500 mt-1">Manage property documents and files</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowNewFolderModal(true)}
            className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Plus size={18} />
            New Folder
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Upload size={18} />
            Upload
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={(e) => handleFileUpload(e.target.files)}
            className="hidden"
          />
        </div>
      </div>

      {/* Search & View Toggle */}
      <div className="flex items-center justify-between">
        <div className="relative w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center border rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 ${viewMode === 'grid' ? 'bg-violet-100 text-violet-600' : 'hover:bg-gray-100'}`}
            >
              <Grid size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 ${viewMode === 'list' ? 'bg-violet-100 text-violet-600' : 'hover:bg-gray-100'}`}
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Breadcrumb */}
      {!searchResults && (
        <div className="flex items-center gap-2 text-sm">
          {folderPath.map((item, index) => (
            <React.Fragment key={index}>
              {index > 0 && <ChevronRight className="text-gray-400" size={16} />}
              <button
                onClick={() => handleBreadcrumbClick(index)}
                className={`hover:text-violet-600 ${
                  index === folderPath.length - 1 ? 'font-medium text-gray-900' : 'text-gray-500'
                }`}
              >
                {item.name}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Upload Progress */}
      {uploads.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-4 space-y-3">
          <h3 className="font-medium text-gray-900">Uploading Files</h3>
          {uploads.map((upload, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-700 truncate">{upload.file.name}</span>
                  <span className="text-gray-500">{upload.progress}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      upload.status === 'error' ? 'bg-red-500' :
                      upload.status === 'complete' ? 'bg-emerald-500' : 'bg-violet-600'
                    }`}
                    style={{ width: `${upload.progress}%` }}
                  />
                </div>
              </div>
              {upload.status === 'complete' && <Check className="text-emerald-500" size={18} />}
              {upload.status === 'error' && <X className="text-red-500" size={18} />}
            </div>
          ))}
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-violet-600" size={32} />
        </div>
      ) : (
        <>
          {/* Folders */}
          {!searchResults && folders.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-gray-500">Folders</h3>
              <div className={viewMode === 'grid' ? 'grid grid-cols-6 gap-4' : 'space-y-2'}>
                {folders.map(folder => (
                  <div
                    key={folder.id}
                    onClick={() => handleFolderClick(folder)}
                    className={`
                      cursor-pointer transition
                      ${viewMode === 'grid' 
                        ? 'bg-white rounded-xl shadow-sm p-4 hover:shadow-md'
                        : 'bg-white rounded-lg p-3 flex items-center gap-3 hover:bg-gray-50'}
                    `}
                  >
                    <Folder className="text-amber-500" size={viewMode === 'grid' ? 32 : 24} />
                    <div className={viewMode === 'grid' ? 'mt-2' : ''}>
                      <p className="font-medium text-gray-900 truncate">{folder.name}</p>
                      <p className="text-xs text-gray-500">{folder.document_count} items</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Documents */}
          <div className="space-y-3">
            {!searchResults && <h3 className="text-sm font-medium text-gray-500">Files</h3>}
            
            {displayedDocuments.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm p-12 text-center">
                <FileText className="mx-auto text-gray-300 mb-4" size={48} />
                <h3 className="font-semibold text-gray-900">
                  {searchResults ? 'No results found' : 'No documents'}
                </h3>
                <p className="text-gray-500 mt-1">
                  {searchResults ? 'Try a different search term' : 'Upload files to get started'}
                </p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-6 gap-4">
                {displayedDocuments.map(doc => {
                  const { icon: Icon, color } = getFileIcon(doc.name);

                  return (
                    <div
                      key={doc.id}
                      className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition group relative"
                    >
                      <button
                        onClick={() => handleToggleStar(doc)}
                        className={`absolute top-2 right-2 p-1 rounded opacity-0 group-hover:opacity-100 transition ${
                          doc.is_starred ? 'text-amber-500 opacity-100' : 'text-gray-400 hover:text-amber-500'
                        }`}
                      >
                        <Star size={16} className={doc.is_starred ? 'fill-amber-500' : ''} />
                      </button>
                      
                      <div 
                        onClick={() => setShowPreviewModal(doc)}
                        className="cursor-pointer"
                      >
                        {doc.thumbnail_url ? (
                          <img
                            src={doc.thumbnail_url}
                            alt={doc.name}
                            className="w-full h-24 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-full h-24 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Icon className={color} size={32} />
                          </div>
                        )}
                        
                        {renaming === doc.id ? (
                          <input
                            type="text"
                            value={renameName}
                            onChange={(e) => setRenameName(e.target.value)}
                            onBlur={() => handleRename(doc)}
                            onKeyDown={(e) => e.key === 'Enter' && handleRename(doc)}
                            autoFocus
                            className="mt-2 w-full px-2 py-1 text-sm border rounded focus:ring-2 focus:ring-violet-500"
                          />
                        ) : (
                          <p className="mt-2 text-sm font-medium text-gray-900 truncate">{doc.name}</p>
                        )}
                        <p className="text-xs text-gray-500">{formatFileSize(doc.size)}</p>
                      </div>

                      <div className="mt-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                        <button
                          onClick={() => window.open(doc.url)}
                          className="p-1 text-gray-400 hover:text-gray-600 rounded"
                        >
                          <Download size={14} />
                        </button>
                        <button
                          onClick={() => setShowShareModal(doc)}
                          className="p-1 text-gray-400 hover:text-gray-600 rounded"
                        >
                          <Share2 size={14} />
                        </button>
                        <button
                          onClick={() => {
                            setRenaming(doc.id);
                            setRenameName(doc.name);
                          }}
                          className="p-1 text-gray-400 hover:text-gray-600 rounded"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(doc)}
                          className="p-1 text-gray-400 hover:text-red-600 rounded"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Name</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Entity</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Size</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Modified</th>
                      <th className="px-6 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {displayedDocuments.map(doc => {
                      const { icon: Icon, color } = getFileIcon(doc.name);

                      return (
                        <tr key={doc.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <Icon className={color} size={20} />
                              <div>
                                <p className="font-medium text-gray-900">{doc.name}</p>
                                <p className="text-sm text-gray-500">by {doc.uploaded_by}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {doc.entity_name ? (
                              <Badge className="bg-gray-100 text-gray-700">
                                {doc.entity_name}
                              </Badge>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-gray-500">
                            {formatFileSize(doc.size)}
                          </td>
                          <td className="px-6 py-4 text-gray-500">
                            {formatDistanceToNow(parseISO(doc.modified_at), { addSuffix: true })}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 justify-end">
                              <button
                                onClick={() => handleToggleStar(doc)}
                                className={doc.is_starred ? 'text-amber-500' : 'text-gray-400 hover:text-amber-500'}
                              >
                                <Star size={18} className={doc.is_starred ? 'fill-amber-500' : ''} />
                              </button>
                              <button
                                onClick={() => window.open(doc.url)}
                                className="p-2 text-gray-400 hover:text-gray-600 rounded"
                              >
                                <Download size={18} />
                              </button>
                              <button
                                onClick={() => setShowShareModal(doc)}
                                className="p-2 text-gray-400 hover:text-gray-600 rounded"
                              >
                                <Share2 size={18} />
                              </button>
                              <button
                                onClick={() => handleDelete(doc)}
                                className="p-2 text-gray-400 hover:text-red-600 rounded"
                              >
                                <Trash2 size={18} />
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
        </>
      )}

      {/* New Folder Modal */}
      {showNewFolderModal && (
        <NewFolderModal
          onClose={() => setShowNewFolderModal(false)}
          onCreate={handleCreateFolder}
        />
      )}

      {/* Preview Modal */}
      {showPreviewModal && (
        <DocumentPreviewModal
          document={showPreviewModal}
          onClose={() => setShowPreviewModal(null)}
        />
      )}

      {/* Share Modal */}
      {showShareModal && (
        <ShareModal
          document={showShareModal}
          onClose={() => setShowShareModal(null)}
        />
      )}
    </div>
  );
};

// New Folder Modal
interface NewFolderModalProps {
  onClose: () => void;
  onCreate: (name: string) => void;
}

const NewFolderModal: React.FC<NewFolderModalProps> = ({ onClose, onCreate }) => {
  const [name, setName] = useState('');

  return (
    <Modal isOpen={true} onClose={onClose} title="New Folder" size="sm">
      <div className="space-y-4">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Folder name"
          autoFocus
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
        />
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={() => onCreate(name)}
            disabled={!name.trim()}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50"
          >
            Create
          </button>
        </div>
      </div>
    </Modal>
  );
};

// Document Preview Modal
interface DocumentPreviewModalProps {
  document: Document;
  onClose: () => void;
}

const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({ document, onClose }) => {
  const isImage = /\.(jpg|jpeg|png|gif|webp)$/i.test(document.name);
  const isPdf = /\.pdf$/i.test(document.name);

  return (
    <Modal isOpen={true} onClose={onClose} title={document.name} size="xl">
      <div className="space-y-4">
        <div className="bg-gray-100 rounded-lg overflow-hidden" style={{ minHeight: '400px' }}>
          {isImage ? (
            <img
              src={document.url}
              alt={document.name}
              className="w-full h-auto"
            />
          ) : isPdf ? (
            <iframe
              src={document.url}
              className="w-full h-[500px]"
              title={document.name}
            />
          ) : (
            <div className="flex items-center justify-center h-96 text-gray-500">
              <div className="text-center">
                <FileText className="mx-auto mb-4" size={48} />
                <p>Preview not available</p>
                <button
                  onClick={() => window.open(document.url)}
                  className="mt-4 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
                >
                  Download to View
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500">Size</p>
            <p className="font-medium">{formatFileSize(document.size)}</p>
          </div>
          <div>
            <p className="text-gray-500">Uploaded</p>
            <p className="font-medium">{format(parseISO(document.uploaded_at), 'MMM d, yyyy')}</p>
          </div>
          <div>
            <p className="text-gray-500">Uploaded by</p>
            <p className="font-medium">{document.uploaded_by}</p>
          </div>
          {document.entity_name && (
            <div>
              <p className="text-gray-500">Related to</p>
              <p className="font-medium">{document.entity_name}</p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

// Share Modal
interface ShareModalProps {
  document: Document;
  onClose: () => void;
}

const ShareModal: React.FC<ShareModalProps> = ({ document, onClose }) => {
  const { showToast } = useToast();
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerateLink = async () => {
    try {
      setLoading(true);
      const link = await documentApi.getShareLink(document.id);
      setShareLink(link);
    } catch (error) {
      showToast('Failed to generate link', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (shareLink) {
      navigator.clipboard.writeText(shareLink);
      showToast('Link copied to clipboard', 'success');
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Share Document" size="md">
      <div className="space-y-4">
        <p className="text-gray-600">
          Generate a shareable link for "{document.name}"
        </p>

        {shareLink ? (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={shareLink}
              readOnly
              className="flex-1 px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm"
            />
            <button
              onClick={handleCopyLink}
              className="p-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
            >
              <Copy size={18} />
            </button>
          </div>
        ) : (
          <button
            onClick={handleGenerateLink}
            disabled={loading}
            className="w-full px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Link size={18} />
            )}
            Generate Share Link
          </button>
        )}

        <div className="flex justify-end pt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DocumentManagement;
