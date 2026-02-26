// Calendar View Component
// src/features/calendar/CalendarView.tsx

import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Plus,
  Clock,
  MapPin,
  Users,
  Filter,
  Grid,
  List,
  Loader2,
  MoreVertical
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  parseISO
} from 'date-fns';
import { Badge } from '../../components/common';

interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
  all_day?: boolean;
  type: 'tour' | 'inspection' | 'maintenance' | 'meeting' | 'lease' | 'payment' | 'other';
  location?: string;
  attendees?: string[];
  description?: string;
  property_id?: string;
  property_name?: string;
}

interface CalendarViewProps {
  events: CalendarEvent[];
  loading?: boolean;
  onEventClick?: (event: CalendarEvent) => void;
  onDateClick?: (date: Date) => void;
  onNewEvent?: () => void;
}

const eventTypeColors: Record<string, { bg: string; text: string; border: string }> = {
  tour: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-400' },
  inspection: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-400' },
  maintenance: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-400' },
  meeting: { bg: 'bg-violet-100', text: 'text-violet-700', border: 'border-violet-400' },
  lease: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-400' },
  payment: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-400' },
  other: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-400' }
};

export const CalendarView: React.FC<CalendarViewProps> = ({
  events,
  loading = false,
  onEventClick,
  onDateClick,
  onNewEvent
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [view, setView] = useState<'month' | 'week' | 'list'>('month');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [filters, setFilters] = useState<string[]>([]);

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);
    
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentMonth]);

  // Filter and group events by date
  const eventsByDate = useMemo(() => {
    const filtered = filters.length > 0
      ? events.filter(e => filters.includes(e.type))
      : events;

    return filtered.reduce((acc, event) => {
      const dateKey = format(parseISO(event.start), 'yyyy-MM-dd');
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(event);
      return acc;
    }, {} as Record<string, CalendarEvent[]>);
  }, [events, filters]);

  const goToToday = () => setCurrentMonth(new Date());
  const goToPrevMonth = () => setCurrentMonth(prev => subMonths(prev, 1));
  const goToNextMonth = () => setCurrentMonth(prev => addMonths(prev, 1));

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    onDateClick?.(date);
  };

  const toggleFilter = (type: string) => {
    setFilters(prev =>
      prev.includes(type)
        ? prev.filter(f => f !== type)
        : [...prev, type]
    );
  };

  if (loading) {
    return (
      <div className="h-[600px] flex items-center justify-center">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={goToPrevMonth}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ChevronLeft size={20} />
            </button>
            <h2 className="text-xl font-bold text-gray-900 min-w-[180px] text-center">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <button
              onClick={goToNextMonth}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ChevronRight size={20} />
            </button>
          </div>
          <button
            onClick={goToToday}
            className="px-3 py-1.5 text-sm font-medium text-violet-600 hover:bg-violet-50 rounded-lg"
          >
            Today
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setView('month')}
              className={`p-2 rounded-md transition ${
                view === 'month' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
              }`}
            >
              <Grid size={18} />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded-md transition ${
                view === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
              }`}
            >
              <List size={18} />
            </button>
          </div>

          {/* New Event */}
          {onNewEvent && (
            <button
              onClick={onNewEvent}
              className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
            >
              <Plus size={18} />
              New Event
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 border-b flex items-center gap-2 overflow-x-auto">
        <Filter size={16} className="text-gray-400 flex-shrink-0" />
        {Object.entries(eventTypeColors).map(([type, colors]) => (
          <button
            key={type}
            onClick={() => toggleFilter(type)}
            className={`px-3 py-1 rounded-full text-sm font-medium capitalize transition ${
              filters.length === 0 || filters.includes(type)
                ? `${colors.bg} ${colors.text}`
                : 'bg-gray-100 text-gray-400'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Calendar Grid */}
      {view === 'month' && (
        <>
          {/* Day Headers */}
          <div className="grid grid-cols-7 border-b">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div
                key={day}
                className="py-3 text-center text-sm font-semibold text-gray-500"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day, index) => {
              const dateKey = format(day, 'yyyy-MM-dd');
              const dayEvents = eventsByDate[dateKey] || [];
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              
              return (
                <div
                  key={index}
                  onClick={() => handleDateClick(day)}
                  className={`min-h-[100px] p-2 border-b border-r cursor-pointer transition ${
                    isCurrentMonth ? 'bg-white' : 'bg-gray-50'
                  } ${isSelected ? 'bg-violet-50' : 'hover:bg-gray-50'}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full ${
                        isToday(day)
                          ? 'bg-violet-600 text-white'
                          : isCurrentMonth
                          ? 'text-gray-900'
                          : 'text-gray-400'
                      }`}
                    >
                      {format(day, 'd')}
                    </span>
                    {dayEvents.length > 3 && (
                      <span className="text-xs text-gray-400">
                        +{dayEvents.length - 3}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    {dayEvents.slice(0, 3).map(event => {
                      const colors = eventTypeColors[event.type] || eventTypeColors.other;
                      return (
                        <button
                          key={event.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            onEventClick?.(event);
                          }}
                          className={`w-full px-2 py-1 text-xs font-medium rounded truncate text-left border-l-2 ${colors.bg} ${colors.text} ${colors.border}`}
                        >
                          {event.all_day ? '' : format(parseISO(event.start), 'h:mm ')}
                          {event.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* List View */}
      {view === 'list' && (
        <div className="divide-y">
          {Object.entries(eventsByDate)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([dateKey, dayEvents]) => {
              const date = parseISO(dateKey);
              
              return (
                <div key={dateKey} className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-12 h-12 rounded-lg flex flex-col items-center justify-center ${
                      isToday(date) ? 'bg-violet-600 text-white' : 'bg-gray-100'
                    }`}>
                      <span className="text-xs font-medium">{format(date, 'EEE')}</span>
                      <span className="text-lg font-bold">{format(date, 'd')}</span>
                    </div>
                    <div>
                      <p className={`font-medium ${isToday(date) ? 'text-violet-600' : 'text-gray-900'}`}>
                        {isToday(date) ? 'Today' : format(date, 'EEEE')}
                      </p>
                      <p className="text-sm text-gray-500">{format(date, 'MMMM d, yyyy')}</p>
                    </div>
                  </div>

                  <div className="space-y-2 ml-15">
                    {dayEvents.map(event => {
                      const colors = eventTypeColors[event.type] || eventTypeColors.other;
                      
                      return (
                        <button
                          key={event.id}
                          onClick={() => onEventClick?.(event)}
                          className={`w-full p-3 rounded-lg border text-left hover:shadow-sm transition ${colors.bg} ${colors.border}`}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <p className={`font-medium ${colors.text}`}>
                                {event.title}
                              </p>
                              <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                {!event.all_day && (
                                  <span className="flex items-center gap-1">
                                    <Clock size={14} />
                                    {format(parseISO(event.start), 'h:mm a')}
                                    {event.end && ` - ${format(parseISO(event.end), 'h:mm a')}`}
                                  </span>
                                )}
                                {event.location && (
                                  <span className="flex items-center gap-1">
                                    <MapPin size={14} />
                                    {event.location}
                                  </span>
                                )}
                                {event.attendees && event.attendees.length > 0 && (
                                  <span className="flex items-center gap-1">
                                    <Users size={14} />
                                    {event.attendees.length}
                                  </span>
                                )}
                              </div>
                            </div>
                            <Badge variant="secondary" size="sm" className="capitalize">
                              {event.type}
                            </Badge>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

          {Object.keys(eventsByDate).length === 0 && (
            <div className="py-12 text-center">
              <Calendar className="mx-auto text-gray-300 mb-4" size={48} />
              <p className="text-gray-500">No events scheduled</p>
            </div>
          )}
        </div>
      )}

      {/* Selected Date Events Sidebar */}
      {selectedDate && view === 'month' && (
        <div className="border-t p-4">
          <h3 className="font-semibold text-gray-900 mb-3">
            {format(selectedDate, 'EEEE, MMMM d')}
          </h3>
          {(eventsByDate[format(selectedDate, 'yyyy-MM-dd')] || []).length > 0 ? (
            <div className="space-y-2">
              {(eventsByDate[format(selectedDate, 'yyyy-MM-dd')] || []).map(event => {
                const colors = eventTypeColors[event.type] || eventTypeColors.other;
                
                return (
                  <button
                    key={event.id}
                    onClick={() => onEventClick?.(event)}
                    className={`w-full p-3 rounded-lg text-left hover:shadow-sm transition ${colors.bg}`}
                  >
                    <p className={`font-medium ${colors.text}`}>{event.title}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {event.all_day ? 'All day' : format(parseISO(event.start), 'h:mm a')}
                      {event.property_name && ` • ${event.property_name}`}
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No events on this day</p>
          )}
        </div>
      )}
    </div>
  );
};

export default CalendarView;
