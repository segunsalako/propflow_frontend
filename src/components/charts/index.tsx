// Charts Components Library
// src/components/charts/index.tsx

import React from 'react';
import {
  LineChart as RechartsLineChart,
  Line,
  AreaChart as RechartsAreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  TooltipProps
} from 'recharts';
import { formatCurrency, formatNumber, formatPercent } from '../../utils/formatters';

// Color palette
export const CHART_COLORS = {
  primary: '#8b5cf6',
  secondary: '#06b6d4',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  gray: '#6b7280'
};

export const COLOR_PALETTE = [
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
  '#ec4899', // pink
  '#6366f1', // indigo
  '#14b8a6', // teal
  '#f97316', // orange
  '#84cc16'  // lime
];

// Custom Tooltip
interface CustomTooltipProps extends TooltipProps<number, string> {
  formatter?: (value: number) => string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({
  active,
  payload,
  label,
  formatter = formatNumber
}) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-white rounded-lg shadow-lg border p-3 text-sm">
      <p className="font-medium text-gray-900 mb-2">{label}</p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-gray-600">{entry.name}:</span>
          <span className="font-medium">{formatter(entry.value as number)}</span>
        </div>
      ))}
    </div>
  );
};

// Line Chart
export interface LineChartProps {
  data: any[];
  lines: {
    dataKey: string;
    name?: string;
    color?: string;
    strokeWidth?: number;
    dashed?: boolean;
  }[];
  xAxisKey?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  valueFormatter?: (value: number) => string;
  xAxisFormatter?: (value: any) => string;
  animate?: boolean;
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  lines,
  xAxisKey = 'name',
  height = 300,
  showGrid = true,
  showLegend = false,
  valueFormatter = formatNumber,
  xAxisFormatter,
  animate = true
}) => {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsLineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />}
        <XAxis
          dataKey={xAxisKey}
          tick={{ fontSize: 12, fill: '#6b7280' }}
          tickLine={false}
          axisLine={{ stroke: '#e5e7eb' }}
          tickFormatter={xAxisFormatter}
        />
        <YAxis
          tick={{ fontSize: 12, fill: '#6b7280' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={valueFormatter}
        />
        <Tooltip content={<CustomTooltip formatter={valueFormatter} />} />
        {showLegend && <Legend />}
        {lines.map((line, index) => (
          <Line
            key={line.dataKey}
            type="monotone"
            dataKey={line.dataKey}
            name={line.name || line.dataKey}
            stroke={line.color || COLOR_PALETTE[index % COLOR_PALETTE.length]}
            strokeWidth={line.strokeWidth || 2}
            strokeDasharray={line.dashed ? '5 5' : undefined}
            dot={false}
            activeDot={{ r: 6, strokeWidth: 2 }}
            isAnimationActive={animate}
          />
        ))}
      </RechartsLineChart>
    </ResponsiveContainer>
  );
};

// Area Chart
export interface AreaChartProps {
  data: any[];
  areas: {
    dataKey: string;
    name?: string;
    color?: string;
    fillOpacity?: number;
    stacked?: boolean;
  }[];
  xAxisKey?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  valueFormatter?: (value: number) => string;
  xAxisFormatter?: (value: any) => string;
  gradient?: boolean;
}

export const AreaChart: React.FC<AreaChartProps> = ({
  data,
  areas,
  xAxisKey = 'name',
  height = 300,
  showGrid = true,
  showLegend = false,
  valueFormatter = formatNumber,
  xAxisFormatter,
  gradient = true
}) => {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsAreaChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <defs>
          {areas.map((area, index) => {
            const color = area.color || COLOR_PALETTE[index % COLOR_PALETTE.length];
            return (
              <linearGradient key={area.dataKey} id={`gradient-${area.dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            );
          })}
        </defs>
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />}
        <XAxis
          dataKey={xAxisKey}
          tick={{ fontSize: 12, fill: '#6b7280' }}
          tickLine={false}
          axisLine={{ stroke: '#e5e7eb' }}
          tickFormatter={xAxisFormatter}
        />
        <YAxis
          tick={{ fontSize: 12, fill: '#6b7280' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={valueFormatter}
        />
        <Tooltip content={<CustomTooltip formatter={valueFormatter} />} />
        {showLegend && <Legend />}
        {areas.map((area, index) => {
          const color = area.color || COLOR_PALETTE[index % COLOR_PALETTE.length];
          return (
            <Area
              key={area.dataKey}
              type="monotone"
              dataKey={area.dataKey}
              name={area.name || area.dataKey}
              stroke={color}
              fill={gradient ? `url(#gradient-${area.dataKey})` : color}
              fillOpacity={area.fillOpacity || (gradient ? 1 : 0.3)}
              stackId={area.stacked ? 'stack' : undefined}
            />
          );
        })}
      </RechartsAreaChart>
    </ResponsiveContainer>
  );
};

// Bar Chart
export interface BarChartProps {
  data: any[];
  bars: {
    dataKey: string;
    name?: string;
    color?: string;
    stacked?: boolean;
  }[];
  xAxisKey?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  valueFormatter?: (value: number) => string;
  xAxisFormatter?: (value: any) => string;
  layout?: 'horizontal' | 'vertical';
  barSize?: number;
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  bars,
  xAxisKey = 'name',
  height = 300,
  showGrid = true,
  showLegend = false,
  valueFormatter = formatNumber,
  xAxisFormatter,
  layout = 'horizontal',
  barSize = 20
}) => {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsBarChart
        data={data}
        layout={layout === 'vertical' ? 'vertical' : 'horizontal'}
        margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
      >
        {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />}
        {layout === 'vertical' ? (
          <>
            <XAxis type="number" tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={valueFormatter} />
            <YAxis type="category" dataKey={xAxisKey} tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={xAxisFormatter} />
          </>
        ) : (
          <>
            <XAxis dataKey={xAxisKey} tick={{ fontSize: 12, fill: '#6b7280' }} tickLine={false} axisLine={{ stroke: '#e5e7eb' }} tickFormatter={xAxisFormatter} />
            <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} tickLine={false} axisLine={false} tickFormatter={valueFormatter} />
          </>
        )}
        <Tooltip content={<CustomTooltip formatter={valueFormatter} />} />
        {showLegend && <Legend />}
        {bars.map((bar, index) => (
          <Bar
            key={bar.dataKey}
            dataKey={bar.dataKey}
            name={bar.name || bar.dataKey}
            fill={bar.color || COLOR_PALETTE[index % COLOR_PALETTE.length]}
            stackId={bar.stacked ? 'stack' : undefined}
            barSize={barSize}
            radius={[4, 4, 0, 0]}
          />
        ))}
      </RechartsBarChart>
    </ResponsiveContainer>
  );
};

// Pie Chart
export interface PieChartProps {
  data: {
    name: string;
    value: number;
    color?: string;
  }[];
  height?: number;
  innerRadius?: number;
  outerRadius?: number;
  showLabel?: boolean;
  showLegend?: boolean;
  valueFormatter?: (value: number) => string;
}

export const PieChart: React.FC<PieChartProps> = ({
  data,
  height = 300,
  innerRadius = 0,
  outerRadius = 80,
  showLabel = true,
  showLegend = true,
  valueFormatter = formatNumber
}) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  const renderLabel = ({ name, value, percent }: any) => {
    if (percent < 0.05) return null;
    return `${(percent * 100).toFixed(0)}%`;
  };

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsPieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          paddingAngle={2}
          dataKey="value"
          label={showLabel ? renderLabel : false}
          labelLine={false}
        >
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.color || COLOR_PALETTE[index % COLOR_PALETTE.length]}
            />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number) => valueFormatter(value)}
          contentStyle={{
            background: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px'
          }}
        />
        {showLegend && (
          <Legend
            layout="vertical"
            align="right"
            verticalAlign="middle"
            formatter={(value: string, entry: any) => (
              <span className="text-sm text-gray-700">{value}</span>
            )}
          />
        )}
      </RechartsPieChart>
    </ResponsiveContainer>
  );
};

// Donut Chart (convenience wrapper)
export const DonutChart: React.FC<PieChartProps> = (props) => (
  <PieChart {...props} innerRadius={props.innerRadius || 60} />
);

// Stat Card with Sparkline
export interface SparklineCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  data: { value: number }[];
  color?: string;
  height?: number;
}

export const SparklineCard: React.FC<SparklineCardProps> = ({
  title,
  value,
  change,
  changeLabel = 'vs last period',
  data,
  color = CHART_COLORS.primary,
  height = 60
}) => {
  const isPositive = (change || 0) >= 0;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {change !== undefined && (
            <p className={`text-sm ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
              {isPositive ? '+' : ''}{change}% {changeLabel}
            </p>
          )}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <RechartsAreaChart data={data}>
          <defs>
            <linearGradient id={`sparkline-${title}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            fill={`url(#sparkline-${title})`}
            strokeWidth={2}
          />
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  );
};

// Progress Bar
export interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  label,
  showValue = true,
  size = 'md',
  color = CHART_COLORS.primary,
  className = ''
}) => {
  const percent = Math.min((value / max) * 100, 100);
  const heights = { sm: 'h-1', md: 'h-2', lg: 'h-4' };

  return (
    <div className={className}>
      {(label || showValue) && (
        <div className="flex justify-between mb-1 text-sm">
          {label && <span className="text-gray-600">{label}</span>}
          {showValue && <span className="font-medium">{percent.toFixed(0)}%</span>}
        </div>
      )}
      <div className={`bg-gray-200 rounded-full overflow-hidden ${heights[size]}`}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${percent}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
};

// Gauge Chart
export interface GaugeChartProps {
  value: number;
  max?: number;
  label?: string;
  size?: number;
  strokeWidth?: number;
  color?: string;
}

export const GaugeChart: React.FC<GaugeChartProps> = ({
  value,
  max = 100,
  label,
  size = 120,
  strokeWidth = 10,
  color = CHART_COLORS.primary
}) => {
  const percent = Math.min((value / max) * 100, 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * Math.PI;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size / 2 + strokeWidth}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference / 2}
          transform={`rotate(180 ${size / 2} ${size / 2})`}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset + circumference / 2}
          strokeLinecap="round"
          transform={`rotate(180 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
        <text
          x={size / 2}
          y={size / 2}
          textAnchor="middle"
          className="text-2xl font-bold fill-gray-900"
        >
          {percent.toFixed(0)}%
        </text>
      </svg>
      {label && <p className="text-sm text-gray-500 mt-2">{label}</p>}
    </div>
  );
};

export default {
  LineChart,
  AreaChart,
  BarChart,
  PieChart,
  DonutChart,
  SparklineCard,
  ProgressBar,
  GaugeChart
};
