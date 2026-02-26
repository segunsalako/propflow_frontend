// src/components/ui/Table.tsx

import { ReactNode } from 'react';
import { cn } from '../../lib/utils';

/* =========================================================
   Base Types
========================================================= */

interface BaseProps {
  children: ReactNode;
  className?: string;
}

/* =========================================================
   Table Components (Compound Pattern)
========================================================= */

export function Table({ children, className }: BaseProps) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="min-w-full divide-y divide-gray-200">
        {children}
      </table>
    </div>
  );
}

export function TableHead({ children, className }: BaseProps) {
  return (
    <thead className={cn('bg-gray-50', className)}>
      {children}
    </thead>
  );
}

export function TableBody({ children, className }: BaseProps) {
  return (
    <tbody className={cn('bg-white divide-y divide-gray-200', className)}>
      {children}
    </tbody>
  );
}

export function TableRow({ children, className }: BaseProps) {
  return (
    <tr
      className={cn(
        'transition-colors hover:bg-gray-50',
        className
      )}
    >
      {children}
    </tr>
  );
}

export function TableHeader({ children, className }: BaseProps) {
  return (
    <th
      className={cn(
        'px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider',
        className
      )}
    >
      {children}
    </th>
  );
}

export function TableCell({ children, className }: BaseProps) {
  return (
    <td
      className={cn(
        'px-6 py-4 whitespace-nowrap text-sm text-gray-700',
        className
      )}
    >
      {children}
    </td>
  );
}

/* =========================================================
   Pagination Component
========================================================= */

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  total: number;
  limit: number;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  total,
  limit,
}: PaginationProps) {
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  const handlePrev = () => {
    if (page > 1) onPageChange(page - 1);
  };

  const handleNext = () => {
    if (page < totalPages) onPageChange(page + 1);
  };

  return (
    <div className="flex items-center justify-between px-6 py-3 bg-white border-t border-gray-200">
      <div className="text-sm text-gray-500">
        Showing {start} to {end} of {total} results
      </div>

      <div className="flex gap-2">
        <button
          onClick={handlePrev}
          disabled={page <= 1}
          className="px-3 py-1 text-sm border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>

        <span className="px-3 py-1 text-sm">
          Page {page} of {totalPages || 1}
        </span>

        <button
          onClick={handleNext}
          disabled={page >= totalPages}
          className="px-3 py-1 text-sm border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );
}