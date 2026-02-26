// Stats/Metrics Card Components
// src/components/common/StatCard.tsx

import React, { ReactNode } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  ArrowUp,
  ArrowDown,
  Info
} from 'lucide-react';
import { Tooltip } from './Popover';

// Simple Stat Card
interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ElementType;
  iconColor?: string;
  trend?: {
    value: number;
    label?: string;
    isGood?: boolean;
  };
  tooltip?: string;
  loading?: boolean;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor = 'text-violet-600 bg-violet-100',
  trend,
  tooltip,
  loading = false,
  className = ''
}) => {
  return (
    <div className={`bg-white rounded-xl shadow-sm p-6 ${className}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-500">{title}</span>
          {tooltip && (
            <Tooltip content={tooltip}>
              <Info size={14} className="text-gray-400 cursor-help" />
            </Tooltip>
          )}
        </div>
        {Icon && (
          <div className={`p-2 rounded-lg ${iconColor}`}>
            <Icon size={20} />
          </div>
        )}
      </div>

      {loading ? (
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-24 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-16" />
        </div>
      ) : (
        <>
          <div className="text-3xl font-bold text-gray-900">{value}</div>
          
          <div className="flex items-center gap-2 mt-1">
            {trend && (
              <span
                className={`
                  flex items-center gap-0.5 text-sm font-medium
                  ${trend.value > 0 
                    ? (trend.isGood !== false ? 'text-emerald-600' : 'text-red-600')
                    : trend.value < 0 
                      ? (trend.isGood !== false ? 'text-red-600' : 'text-emerald-600')
                      : 'text-gray-500'
                  }
                `}
              >
                {trend.value > 0 ? (
                  <TrendingUp size={16} />
                ) : trend.value < 0 ? (
                  <TrendingDown size={16} />
                ) : (
                  <Minus size={16} />
                )}
                {Math.abs(trend.value)}%
                {trend.label && <span className="text-gray-500 font-normal ml-1">{trend.label}</span>}
              </span>
            )}
            {subtitle && !trend && (
              <span className="text-sm text-gray-500">{subtitle}</span>
            )}
          </div>
        </>
      )}
    </div>
  );
};

// Mini Stat (for inline display)
interface MiniStatProps {
  label: string;
  value: string | number;
  trend?: number;
  color?: 'default' | 'success' | 'warning' | 'error';
  className?: string;
}

export const MiniStat: React.FC<MiniStatProps> = ({
  label,
  value,
  trend,
  color = 'default',
  className = ''
}) => {
  const colorClasses = {
    default: 'text-gray-900',
    success: 'text-emerald-600',
    warning: 'text-amber-600',
    error: 'text-red-600'
  };

  return (
    <div className={`text-center ${className}`}>
      <div className={`text-2xl font-bold ${colorClasses[color]}`}>
        {value}
      </div>
      <div className="text-sm text-gray-500 flex items-center justify-center gap-1">
        {label}
        {trend !== undefined && (
          <span className={`flex items-center ${trend >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {trend >= 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
    </div>
  );
};

// Stat with Progress
interface ProgressStatProps {
  title: string;
  value: number;
  max: number;
  format?: (value: number, max: number) => string;
  color?: 'violet' | 'emerald' | 'amber' | 'red' | 'blue';
  showPercentage?: boolean;
  className?: string;
}

export const ProgressStat: React.FC<ProgressStatProps> = ({
  title,
  value,
  max,
  format = (v, m) => `${v} / ${m}`,
  color = 'violet',
  showPercentage = true,
  className = ''
}) => {
  const percentage = max > 0 ? (value / max) * 100 : 0;
  
  const colorClasses = {
    violet: 'bg-violet-600',
    emerald: 'bg-emerald-600',
    amber: 'bg-amber-600',
    red: 'bg-red-600',
    blue: 'bg-blue-600'
  };

  return (
    <div className={className}>
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium text-gray-700">{title}</span>
        <span className="text-sm text-gray-500">
          {format(value, max)}
          {showPercentage && ` (${percentage.toFixed(0)}%)`}
        </span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClasses[color]}`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  );
};

// Stats Row (horizontal stat cards)
interface StatsRowProps {
  stats: Array<{
    label: string;
    value: string | number;
    icon?: React.ElementType;
    color?: string;
  }>;
  className?: string;
}

export const StatsRow: React.FC<StatsRowProps> = ({
  stats,
  className = ''
}) => {
  return (
    <div className={`grid grid-cols-${stats.length} gap-4 ${className}`}>
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div key={index} className="flex items-center gap-3 p-4 bg-white rounded-lg shadow-sm">
            {Icon && (
              <div className={`p-2 rounded-lg ${stat.color || 'bg-gray-100 text-gray-600'}`}>
                <Icon size={20} />
              </div>
            )}
            <div>
              <div className="text-xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Comparison Stat Card
interface ComparisonStatProps {
  title: string;
  current: {
    value: number;
    label: string;
  };
  previous: {
    value: number;
    label: string;
  };
  format?: (value: number) => string;
  higherIsBetter?: boolean;
  className?: string;
}

export const ComparisonStat: React.FC<ComparisonStatProps> = ({
  title,
  current,
  previous,
  format = (v) => v.toString(),
  higherIsBetter = true,
  className = ''
}) => {
  const change = previous.value !== 0 
    ? ((current.value - previous.value) / previous.value) * 100 
    : 0;
  
  const isPositive = change > 0;
  const isGood = higherIsBetter ? isPositive : !isPositive;

  return (
    <div className={`bg-white rounded-xl shadow-sm p-6 ${className}`}>
      <h3 className="text-sm font-medium text-gray-500 mb-4">{title}</h3>
      
      <div className="flex items-end justify-between">
        <div>
          <div className="text-3xl font-bold text-gray-900">
            {format(current.value)}
          </div>
          <div className="text-sm text-gray-500">{current.label}</div>
        </div>
        
        <div className="text-right">
          <div className="text-lg font-medium text-gray-600">
            {format(previous.value)}
          </div>
          <div className="text-sm text-gray-500">{previous.label}</div>
        </div>
      </div>

      <div className={`
        mt-4 flex items-center gap-1 text-sm font-medium
        ${isGood ? 'text-emerald-600' : 'text-red-600'}
      `}>
        {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
        {Math.abs(change).toFixed(1)}% vs {previous.label.toLowerCase()}
      </div>
    </div>
  );
};

// Circular Progress Stat
interface CircularStatProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  color?: 'violet' | 'emerald' | 'amber' | 'red' | 'blue';
  label?: string;
  sublabel?: string;
  showPercentage?: boolean;
  className?: string;
}

export const CircularStat: React.FC<CircularStatProps> = ({
  value,
  max = 100,
  size = 'md',
  color = 'violet',
  label,
  sublabel,
  showPercentage = true,
  className = ''
}) => {
  const percentage = max > 0 ? (value / max) * 100 : 0;
  
  const sizeConfig = {
    sm: { width: 64, strokeWidth: 6, fontSize: 'text-lg' },
    md: { width: 96, strokeWidth: 8, fontSize: 'text-2xl' },
    lg: { width: 128, strokeWidth: 10, fontSize: 'text-3xl' }
  };

  const config = sizeConfig[size];
  const radius = (config.width - config.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const colorClasses = {
    violet: 'stroke-violet-600',
    emerald: 'stroke-emerald-600',
    amber: 'stroke-amber-600',
    red: 'stroke-red-600',
    blue: 'stroke-blue-600'
  };

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="relative" style={{ width: config.width, height: config.width }}>
        <svg className="w-full h-full -rotate-90">
          <circle
            cx={config.width / 2}
            cy={config.width / 2}
            r={radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth={config.strokeWidth}
          />
          <circle
            cx={config.width / 2}
            cy={config.width / 2}
            r={radius}
            fill="none"
            className={colorClasses[color]}
            strokeWidth={config.strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold text-gray-900 ${config.fontSize}`}>
            {showPercentage ? `${percentage.toFixed(0)}%` : value}
          </span>
        </div>
      </div>
      {label && (
        <div className="mt-2 text-center">
          <div className="text-sm font-medium text-gray-900">{label}</div>
          {sublabel && <div className="text-xs text-gray-500">{sublabel}</div>}
        </div>
      )}
    </div>
  );
};

// Stats Grid Component
interface StatsGridProps {
  children: ReactNode;
  columns?: 2 | 3 | 4 | 5 | 6;
  className?: string;
}

export const StatsGrid: React.FC<StatsGridProps> = ({
  children,
  columns = 4,
  className = ''
}) => {
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6'
  };

  return (
    <div className={`grid ${gridCols[columns]} gap-4 ${className}`}>
      {children}
    </div>
  );
};

export default StatCard;
