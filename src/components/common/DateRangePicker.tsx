// Date Range Picker Component
// src/components/common/DateRangePicker.tsx

import React, { useState, useRef, useEffect } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isWithinInterval,
  isBefore,
  isAfter,
  startOfDay,
  endOfDay,
  subDays,
  startOfYear,
  endOfYear,
  startOfQuarter,
  endOfQuarter,
  subMonths as subMonthsFn,
  subYears
} from 'date-fns';

export interface DateRange {
  startDate: Date | null;
  endDate: Date | null;
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
  showPresets?: boolean;
  className?: string;
}

interface PresetRange {
  label: string;
  getValue: () => DateRange;
}

const presetRanges: PresetRange[] = [
  {
    label: 'Today',
    getValue: () => ({
      startDate: startOfDay(new Date()),
      endDate: endOfDay(new Date())
    })
  },
  {
    label: 'Yesterday',
    getValue: () => ({
      startDate: startOfDay(subDays(new Date(), 1)),
      endDate: endOfDay(subDays(new Date(), 1))
    })
  },
  {
    label: 'Last 7 Days',
    getValue: () => ({
      startDate: startOfDay(subDays(new Date(), 6)),
      endDate: endOfDay(new Date())
    })
  },
  {
    label: 'Last 30 Days',
    getValue: () => ({
      startDate: startOfDay(subDays(new Date(), 29)),
      endDate: endOfDay(new Date())
    })
  },
  {
    label: 'This Month',
    getValue: () => ({
      startDate: startOfMonth(new Date()),
      endDate: endOfMonth(new Date())
    })
  },
  {
    label: 'Last Month',
    getValue: () => ({
      startDate: startOfMonth(subMonthsFn(new Date(), 1)),
      endDate: endOfMonth(subMonthsFn(new Date(), 1))
    })
  },
  {
    label: 'This Quarter',
    getValue: () => ({
      startDate: startOfQuarter(new Date()),
      endDate: endOfQuarter(new Date())
    })
  },
  {
    label: 'This Year',
    getValue: () => ({
      startDate: startOfYear(new Date()),
      endDate: endOfYear(new Date())
    })
  },
  {
    label: 'Last Year',
    getValue: () => ({
      startDate: startOfYear(subYears(new Date(), 1)),
      endDate: endOfYear(subYears(new Date(), 1))
    })
  }
];

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  value,
  onChange,
  placeholder = 'Select date range',
  minDate,
  maxDate,
  disabled = false,
  showPresets = true,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(value.startDate || new Date());
  const [hoverDate, setHoverDate] = useState<Date | null>(null);
  const [selecting, setSelecting] = useState<'start' | 'end'>('start');
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Generate calendar days
  const generateCalendarDays = (month: Date) => {
    const start = startOfWeek(startOfMonth(month));
    const end = endOfWeek(endOfMonth(month));
    const days: Date[] = [];
    let day = start;

    while (day <= end) {
      days.push(day);
      day = addDays(day, 1);
    }

    return days;
  };

  // Check if date is in range
  const isInRange = (day: Date) => {
    const { startDate, endDate } = value;
    if (!startDate) return false;
    
    const end = endDate || hoverDate;
    if (!end) return false;

    return isWithinInterval(day, {
      start: isBefore(startDate, end) ? startDate : end,
      end: isBefore(startDate, end) ? end : startDate
    });
  };

  // Check if date is disabled
  const isDateDisabled = (day: Date) => {
    if (minDate && isBefore(day, startOfDay(minDate))) return true;
    if (maxDate && isAfter(day, endOfDay(maxDate))) return true;
    return false;
  };

  // Handle date click
  const handleDateClick = (day: Date) => {
    if (isDateDisabled(day)) return;

    if (selecting === 'start' || !value.startDate) {
      onChange({ startDate: day, endDate: null });
      setSelecting('end');
    } else {
      const newRange = isBefore(day, value.startDate)
        ? { startDate: day, endDate: value.startDate }
        : { startDate: value.startDate, endDate: day };
      onChange(newRange);
      setSelecting('start');
      setIsOpen(false);
    }
  };

  // Handle preset click
  const handlePresetClick = (preset: PresetRange) => {
    onChange(preset.getValue());
    setIsOpen(false);
  };

  // Clear selection
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange({ startDate: null, endDate: null });
    setSelecting('start');
  };

  // Format display value
  const getDisplayValue = () => {
    const { startDate, endDate } = value;
    if (!startDate) return placeholder;
    if (!endDate) return format(startDate, 'MMM d, yyyy');
    return `${format(startDate, 'MMM d, yyyy')} - ${format(endDate, 'MMM d, yyyy')}`;
  };

  const days = generateCalendarDays(currentMonth);
  const nextMonthDays = generateCalendarDays(addMonths(currentMonth, 1));

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`
          w-full flex items-center justify-between gap-2 px-3 py-2 
          border border-gray-300 rounded-lg bg-white
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-gray-400 cursor-pointer'}
          ${isOpen ? 'ring-2 ring-violet-500 border-violet-500' : ''}
        `}
      >
        <div className="flex items-center gap-2">
          <Calendar size={18} className="text-gray-400" />
          <span className={value.startDate ? 'text-gray-900' : 'text-gray-500'}>
            {getDisplayValue()}
          </span>
        </div>
        {value.startDate && !disabled && (
          <button
            onClick={handleClear}
            className="p-0.5 hover:bg-gray-100 rounded"
          >
            <X size={16} className="text-gray-400" />
          </button>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 left-0">
          <div className="flex">
            {/* Presets */}
            {showPresets && (
              <div className="w-40 border-r border-gray-200 p-3">
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Quick Select</p>
                <div className="space-y-1">
                  {presetRanges.map(preset => (
                    <button
                      key={preset.label}
                      onClick={() => handlePresetClick(preset)}
                      className="w-full text-left px-2 py-1.5 text-sm text-gray-700 hover:bg-violet-50 hover:text-violet-700 rounded"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Calendars */}
            <div className="p-4">
              <div className="flex gap-8">
                {/* First Month */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <button
                      onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <ChevronLeft size={20} className="text-gray-600" />
                    </button>
                    <span className="font-semibold text-gray-900">
                      {format(currentMonth, 'MMMM yyyy')}
                    </span>
                    <div className="w-6" />
                  </div>
                  <CalendarGrid
                    days={days}
                    currentMonth={currentMonth}
                    value={value}
                    hoverDate={hoverDate}
                    selecting={selecting}
                    isInRange={isInRange}
                    isDateDisabled={isDateDisabled}
                    onDateClick={handleDateClick}
                    onDateHover={setHoverDate}
                  />
                </div>

                {/* Second Month */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-6" />
                    <span className="font-semibold text-gray-900">
                      {format(addMonths(currentMonth, 1), 'MMMM yyyy')}
                    </span>
                    <button
                      onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <ChevronRight size={20} className="text-gray-600" />
                    </button>
                  </div>
                  <CalendarGrid
                    days={nextMonthDays}
                    currentMonth={addMonths(currentMonth, 1)}
                    value={value}
                    hoverDate={hoverDate}
                    selecting={selecting}
                    isInRange={isInRange}
                    isDateDisabled={isDateDisabled}
                    onDateClick={handleDateClick}
                    onDateHover={setHoverDate}
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="mt-4 pt-4 border-t flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  {selecting === 'start' ? 'Select start date' : 'Select end date'}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    disabled={!value.startDate || !value.endDate}
                    className="px-3 py-1.5 text-sm bg-violet-600 text-white rounded hover:bg-violet-700 disabled:opacity-50"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Calendar Grid Component
const CalendarGrid: React.FC<{
  days: Date[];
  currentMonth: Date;
  value: DateRange;
  hoverDate: Date | null;
  selecting: 'start' | 'end';
  isInRange: (day: Date) => boolean;
  isDateDisabled: (day: Date) => boolean;
  onDateClick: (day: Date) => void;
  onDateHover: (day: Date | null) => void;
}> = ({
  days,
  currentMonth,
  value,
  hoverDate,
  selecting,
  isInRange,
  isDateDisabled,
  onDateClick,
  onDateHover
}) => {
  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  return (
    <div className="w-64">
      {/* Week day headers */}
      <div className="grid grid-cols-7 mb-2">
        {weekDays.map(day => (
          <div key={day} className="text-center text-xs font-medium text-gray-500 py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, idx) => {
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isStart = value.startDate && isSameDay(day, value.startDate);
          const isEnd = value.endDate && isSameDay(day, value.endDate);
          const inRange = isInRange(day);
          const isDisabled = isDateDisabled(day);
          const isToday = isSameDay(day, new Date());

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onDateClick(day)}
              onMouseEnter={() => selecting === 'end' && onDateHover(day)}
              onMouseLeave={() => onDateHover(null)}
              disabled={isDisabled}
              className={`
                relative w-8 h-8 text-sm rounded-full transition
                ${!isCurrentMonth ? 'text-gray-300' : 'text-gray-700'}
                ${isDisabled ? 'opacity-30 cursor-not-allowed' : 'hover:bg-violet-100'}
                ${inRange && !isStart && !isEnd ? 'bg-violet-50' : ''}
                ${isStart || isEnd ? 'bg-violet-600 text-white hover:bg-violet-700' : ''}
                ${isToday && !isStart && !isEnd ? 'ring-1 ring-violet-400' : ''}
              `}
            >
              {format(day, 'd')}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DateRangePicker;
