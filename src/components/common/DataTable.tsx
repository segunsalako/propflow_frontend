// DataTable Component
// src/components/common/DataTable.tsx

import React, { useState, useMemo } from 'react';
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
  Filter,
  Download,
  MoreHorizontal,
  Check,
  X,
  Loader2
} from 'lucide-react';

export interface Column<T = any> {
  key: string;
  header: string;
  accessor?: keyof T | ((row: T) => any);
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  align?: 'left' | 'center' | 'right';
  sticky?: 'left' | 'right';
  render?: (value: any, row: T, index: number) => React.ReactNode;
  headerRender?: () => React.ReactNode;
  className?: string;
  hidden?: boolean;
}

export interface DataTableProps<T = any> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  emptyMessage?: string;
  emptyIcon?: React.ReactNode;
  
  // Selection
  selectable?: boolean;
  selectedRows?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  getRowId?: (row: T) => string;
  
  // Sorting
  sortable?: boolean;
  defaultSortColumn?: string;
  defaultSortDirection?: 'asc' | 'desc';
  onSort?: (column: string, direction: 'asc' | 'desc') => void;
  
  // Pagination
  pagination?: boolean;
  pageSize?: number;
  pageSizeOptions?: number[];
  totalItems?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  
  // Search
  searchable?: boolean;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  
  // Actions
  actions?: {
    label: string;
    icon?: React.ReactNode;
    onClick: (selectedRows: T[]) => void;
    disabled?: boolean;
  }[];
  
  // Row actions
  rowActions?: (row: T) => {
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
    danger?: boolean;
    disabled?: boolean;
  }[];
  
  // Callbacks
  onRowClick?: (row: T) => void;
  onRowDoubleClick?: (row: T) => void;
  
  // Styling
  striped?: boolean;
  hoverable?: boolean;
  compact?: boolean;
  bordered?: boolean;
  className?: string;
  headerClassName?: string;
  rowClassName?: (row: T, index: number) => string;
  
  // Export
  exportable?: boolean;
  onExport?: (format: 'csv' | 'excel' | 'pdf') => void;
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  loading = false,
  emptyMessage = 'No data available',
  emptyIcon,
  
  selectable = false,
  selectedRows = [],
  onSelectionChange,
  getRowId = (row) => row.id,
  
  sortable = true,
  defaultSortColumn,
  defaultSortDirection = 'asc',
  onSort,
  
  pagination = true,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  totalItems,
  currentPage: controlledPage,
  onPageChange,
  onPageSizeChange,
  
  searchable = false,
  searchPlaceholder = 'Search...',
  onSearch,
  
  actions = [],
  rowActions,
  
  onRowClick,
  onRowDoubleClick,
  
  striped = true,
  hoverable = true,
  compact = false,
  bordered = false,
  className = '',
  headerClassName = '',
  rowClassName,
  
  exportable = false,
  onExport
}: DataTableProps<T>) {
  const [sortColumn, setSortColumn] = useState(defaultSortColumn);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>(defaultSortDirection);
  const [internalPage, setInternalPage] = useState(1);
  const [internalPageSize, setInternalPageSize] = useState(initialPageSize);
  const [searchQuery, setSearchQuery] = useState('');
  const [openRowMenu, setOpenRowMenu] = useState<string | null>(null);

  const currentPage = controlledPage ?? internalPage;
  const pageSize = internalPageSize;

  const visibleColumns = useMemo(
    () => columns.filter(col => !col.hidden),
    [columns]
  );

  const handleSort = (column: string) => {
    if (!sortable) return;
    
    const newDirection = sortColumn === column && sortDirection === 'asc' ? 'desc' : 'asc';
    setSortColumn(column);
    setSortDirection(newDirection);
    onSort?.(column, newDirection);
  };

  const handlePageChange = (page: number) => {
    if (onPageChange) {
      onPageChange(page);
    } else {
      setInternalPage(page);
    }
  };

  const handlePageSizeChange = (size: number) => {
    setInternalPageSize(size);
    handlePageChange(1);
    onPageSizeChange?.(size);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch?.(query);
    handlePageChange(1);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      onSelectionChange?.(data.map(row => getRowId(row)));
    } else {
      onSelectionChange?.([]);
    }
  };

  const handleSelectRow = (rowId: string, checked: boolean) => {
    if (checked) {
      onSelectionChange?.([...selectedRows, rowId]);
    } else {
      onSelectionChange?.(selectedRows.filter(id => id !== rowId));
    }
  };

  const getCellValue = (row: T, column: Column<T>) => {
    if (column.accessor) {
      if (typeof column.accessor === 'function') {
        return column.accessor(row);
      }
      return row[column.accessor];
    }
    return row[column.key];
  };

  const total = totalItems ?? data.length;
  const totalPages = Math.ceil(total / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, total);

  const displayData = useMemo(() => {
    if (onPageChange || onSort) {
      // Server-side pagination/sorting
      return data;
    }
    
    let result = [...data];
    
    // Client-side sorting
    if (sortColumn) {
      result.sort((a, b) => {
        const col = columns.find(c => c.key === sortColumn);
        const aVal = col ? getCellValue(a, col) : a[sortColumn];
        const bVal = col ? getCellValue(b, col) : b[sortColumn];
        
        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }
    
    // Client-side pagination
    if (pagination && !onPageChange) {
      result = result.slice(startIndex, endIndex);
    }
    
    return result;
  }, [data, sortColumn, sortDirection, currentPage, pageSize, pagination, onPageChange, onSort]);

  const allSelected = data.length > 0 && selectedRows.length === data.length;
  const someSelected = selectedRows.length > 0 && selectedRows.length < data.length;

  return (
    <div className={`bg-white rounded-xl shadow-sm border ${className}`}>
      {/* Toolbar */}
      {(searchable || actions.length > 0 || exportable) && (
        <div className="px-4 py-3 border-b flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {searchable && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="pl-9 pr-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 w-64"
                />
              </div>
            )}
            
            {selectable && selectedRows.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">
                  {selectedRows.length} selected
                </span>
                {actions.map((action, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      const selectedData = data.filter(row => selectedRows.includes(getRowId(row)));
                      action.onClick(selectedData);
                    }}
                    disabled={action.disabled}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg disabled:opacity-50"
                  >
                    {action.icon}
                    {action.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          
          {exportable && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onExport?.('csv')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                <Download size={16} />
                Export
              </button>
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className={`bg-gray-50 ${headerClassName}`}>
            <tr>
              {selectable && (
                <th className="w-12 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = someSelected;
                    }}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                  />
                </th>
              )}
              {visibleColumns.map((column) => (
                <th
                  key={column.key}
                  style={{
                    width: column.width,
                    minWidth: column.minWidth,
                    maxWidth: column.maxWidth
                  }}
                  className={`px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider ${
                    column.sortable !== false && sortable ? 'cursor-pointer select-none hover:bg-gray-100' : ''
                  } ${column.align === 'center' ? 'text-center' : ''} ${column.align === 'right' ? 'text-right' : ''}`}
                  onClick={() => column.sortable !== false && handleSort(column.key)}
                >
                  <div className="flex items-center gap-1.5">
                    {column.headerRender ? column.headerRender() : column.header}
                    {sortable && column.sortable !== false && (
                      <span className="text-gray-400">
                        {sortColumn === column.key ? (
                          sortDirection === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />
                        ) : (
                          <div className="w-3.5" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {rowActions && <th className="w-12 px-4 py-3" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={visibleColumns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)} className="px-4 py-12 text-center">
                  <Loader2 className="animate-spin mx-auto text-violet-600 mb-2" size={24} />
                  <p className="text-gray-500">Loading...</p>
                </td>
              </tr>
            ) : displayData.length === 0 ? (
              <tr>
                <td colSpan={visibleColumns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)} className="px-4 py-12 text-center">
                  {emptyIcon && <div className="mb-4">{emptyIcon}</div>}
                  <p className="text-gray-500">{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              displayData.map((row, index) => {
                const rowId = getRowId(row);
                const isSelected = selectedRows.includes(rowId);
                
                return (
                  <tr
                    key={rowId}
                    className={`
                      ${striped && index % 2 === 1 ? 'bg-gray-50/50' : ''}
                      ${hoverable ? 'hover:bg-violet-50/50' : ''}
                      ${isSelected ? 'bg-violet-50' : ''}
                      ${onRowClick ? 'cursor-pointer' : ''}
                      ${rowClassName ? rowClassName(row, index) : ''}
                    `}
                    onClick={() => onRowClick?.(row)}
                    onDoubleClick={() => onRowDoubleClick?.(row)}
                  >
                    {selectable && (
                      <td className="w-12 px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => handleSelectRow(rowId, e.target.checked)}
                          className="w-4 h-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                        />
                      </td>
                    )}
                    {visibleColumns.map((column) => {
                      const value = getCellValue(row, column);
                      return (
                        <td
                          key={column.key}
                          className={`px-4 ${compact ? 'py-2' : 'py-3'} text-sm text-gray-900 ${column.className || ''} ${
                            column.align === 'center' ? 'text-center' : ''
                          } ${column.align === 'right' ? 'text-right' : ''}`}
                        >
                          {column.render ? column.render(value, row, index) : value}
                        </td>
                      );
                    })}
                    {rowActions && (
                      <td className="w-12 px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <div className="relative">
                          <button
                            onClick={() => setOpenRowMenu(openRowMenu === rowId ? null : rowId)}
                            className="p-1 hover:bg-gray-100 rounded"
                          >
                            <MoreHorizontal size={18} className="text-gray-500" />
                          </button>
                          {openRowMenu === rowId && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setOpenRowMenu(null)} />
                              <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border z-20 py-1">
                                {rowActions(row).map((action, idx) => (
                                  <button
                                    key={idx}
                                    onClick={() => {
                                      action.onClick();
                                      setOpenRowMenu(null);
                                    }}
                                    disabled={action.disabled}
                                    className={`w-full flex items-center gap-2 px-4 py-2 text-sm ${
                                      action.danger ? 'text-red-600 hover:bg-red-50' : 'text-gray-700 hover:bg-gray-50'
                                    } disabled:opacity-50`}
                                  >
                                    {action.icon}
                                    {action.label}
                                  </button>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && totalPages > 0 && (
        <div className="px-4 py-3 border-t flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>Show</span>
            <select
              value={pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              className="border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {pageSizeOptions.map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
            <span>of {total} results</span>
          </div>
          
          <div className="flex items-center gap-1">
            <button
              onClick={() => handlePageChange(1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronsLeft size={18} />
            </button>
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={18} />
            </button>
            
            <span className="px-3 py-1 text-sm">
              Page {currentPage} of {totalPages}
            </span>
            
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight size={18} />
            </button>
            <button
              onClick={() => handlePageChange(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronsRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
