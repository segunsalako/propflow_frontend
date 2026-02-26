// Bulk Actions Component
// src/components/common/BulkActions.tsx

import React, { useState } from 'react';
import {
  CheckSquare,
  X,
  Trash2,
  Mail,
  Download,
  Archive,
  Tag,
  Edit,
  Send,
  Copy,
  MoreHorizontal,
  Loader2,
  AlertTriangle
} from 'lucide-react';

export interface BulkAction {
  id: string;
  label: string;
  icon: React.ElementType;
  variant?: 'default' | 'danger' | 'warning';
  requiresConfirmation?: boolean;
  confirmMessage?: string;
}

interface BulkActionsProps {
  selectedCount: number;
  totalCount: number;
  actions: BulkAction[];
  onAction: (actionId: string) => Promise<void>;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  isAllSelected?: boolean;
}

export const BulkActions: React.FC<BulkActionsProps> = ({
  selectedCount,
  totalCount,
  actions,
  onAction,
  onSelectAll,
  onDeselectAll,
  isAllSelected = false
}) => {
  const [loading, setLoading] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState<BulkAction | null>(null);
  const [showMore, setShowMore] = useState(false);

  const handleAction = async (action: BulkAction) => {
    if (action.requiresConfirmation) {
      setShowConfirm(action);
      return;
    }
    
    await executeAction(action.id);
  };

  const executeAction = async (actionId: string) => {
    try {
      setLoading(actionId);
      setShowConfirm(null);
      await onAction(actionId);
    } finally {
      setLoading(null);
    }
  };

  // Split actions into primary (first 4) and more
  const primaryActions = actions.slice(0, 4);
  const moreActions = actions.slice(4);

  if (selectedCount === 0) return null;

  return (
    <>
      {/* Bulk Actions Bar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
        <div className="bg-gray-900 text-white rounded-xl shadow-2xl flex items-center gap-2 px-4 py-3">
          {/* Selection Info */}
          <div className="flex items-center gap-3 pr-4 border-r border-gray-700">
            <CheckSquare size={18} className="text-violet-400" />
            <span className="font-medium">
              {selectedCount} selected
            </span>
            {!isAllSelected && selectedCount < totalCount && (
              <button
                onClick={onSelectAll}
                className="text-sm text-violet-400 hover:text-violet-300"
              >
                Select all {totalCount}
              </button>
            )}
          </div>

          {/* Primary Actions */}
          <div className="flex items-center gap-1">
            {primaryActions.map(action => {
              const Icon = action.icon;
              const isLoading = loading === action.id;
              
              return (
                <button
                  key={action.id}
                  onClick={() => handleAction(action)}
                  disabled={!!loading}
                  className={`
                    flex items-center gap-2 px-3 py-1.5 rounded-lg transition
                    ${action.variant === 'danger' 
                      ? 'hover:bg-red-600 text-red-400 hover:text-white' 
                      : action.variant === 'warning'
                        ? 'hover:bg-amber-600 text-amber-400 hover:text-white'
                        : 'hover:bg-gray-700'
                    }
                    disabled:opacity-50
                  `}
                >
                  {isLoading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Icon size={16} />
                  )}
                  <span className="text-sm">{action.label}</span>
                </button>
              );
            })}

            {/* More Actions */}
            {moreActions.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setShowMore(!showMore)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-700 transition"
                >
                  <MoreHorizontal size={16} />
                  <span className="text-sm">More</span>
                </button>

                {showMore && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowMore(false)}
                    />
                    <div className="absolute bottom-full mb-2 right-0 w-48 bg-gray-800 rounded-lg shadow-xl z-20 py-1">
                      {moreActions.map(action => {
                        const Icon = action.icon;
                        return (
                          <button
                            key={action.id}
                            onClick={() => {
                              setShowMore(false);
                              handleAction(action);
                            }}
                            className={`
                              w-full flex items-center gap-2 px-4 py-2 text-left transition
                              ${action.variant === 'danger' 
                                ? 'text-red-400 hover:bg-red-600 hover:text-white' 
                                : 'hover:bg-gray-700'
                              }
                            `}
                          >
                            <Icon size={16} />
                            <span className="text-sm">{action.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Close Button */}
          <button
            onClick={onDeselectAll}
            className="ml-2 p-1.5 hover:bg-gray-700 rounded-lg transition"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div 
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowConfirm(null)}
          />
          <div className="relative bg-white rounded-xl shadow-2xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-full ${
                showConfirm.variant === 'danger' ? 'bg-red-100' : 'bg-amber-100'
              }`}>
                <AlertTriangle className={
                  showConfirm.variant === 'danger' ? 'text-red-600' : 'text-amber-600'
                } size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                Confirm {showConfirm.label}
              </h3>
            </div>
            <p className="text-gray-600 mb-6">
              {showConfirm.confirmMessage || `Are you sure you want to ${showConfirm.label.toLowerCase()} ${selectedCount} selected items?`}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirm(null)}
                className="px-4 py-2 text-gray-700 font-medium rounded-lg hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={() => executeAction(showConfirm.id)}
                disabled={!!loading}
                className={`
                  px-4 py-2 font-medium rounded-lg flex items-center gap-2
                  ${showConfirm.variant === 'danger'
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-violet-600 text-white hover:bg-violet-700'
                  }
                  disabled:opacity-50
                `}
              >
                {loading === showConfirm.id && <Loader2 size={16} className="animate-spin" />}
                {showConfirm.label}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Common bulk actions presets
export const commonBulkActions: Record<string, BulkAction> = {
  delete: {
    id: 'delete',
    label: 'Delete',
    icon: Trash2,
    variant: 'danger',
    requiresConfirmation: true,
    confirmMessage: 'This action cannot be undone. Are you sure you want to delete the selected items?'
  },
  archive: {
    id: 'archive',
    label: 'Archive',
    icon: Archive,
    requiresConfirmation: true
  },
  email: {
    id: 'email',
    label: 'Send Email',
    icon: Mail
  },
  export: {
    id: 'export',
    label: 'Export',
    icon: Download
  },
  tag: {
    id: 'tag',
    label: 'Add Tag',
    icon: Tag
  },
  edit: {
    id: 'edit',
    label: 'Bulk Edit',
    icon: Edit
  },
  duplicate: {
    id: 'duplicate',
    label: 'Duplicate',
    icon: Copy
  },
  send: {
    id: 'send',
    label: 'Send',
    icon: Send
  }
};

export default BulkActions;
