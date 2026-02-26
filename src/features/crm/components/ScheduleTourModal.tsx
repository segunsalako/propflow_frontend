// Schedule Tour Modal Component
// src/features/crm/components/ScheduleTourModal.tsx

import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  User,
  Video,
  Key,
  Building,
  ChevronLeft,
  ChevronRight,
  Check,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { format, addDays, startOfWeek, isSameDay, isToday, isBefore, setHours, setMinutes } from 'date-fns';
import { crmApi, Lead } from '../../../api/crmApi';
import { propertiesApi } from '../../../api/propertiesApi';
import { usersApi } from '../../../api/usersApi';
import { useToast } from '../../../hooks/useToast';

interface Unit {
  id: string;
  unit_number: string;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  rent: number;
  status: string;
}

interface Agent {
  id: string;
  name: string;
  email: string;
  availability?: any;
}

interface TimeSlot {
  time: string;
  display: string;
  available: boolean;
}

interface ScheduleTourModalProps {
  lead: Lead;
  onClose: () => void;
  onSchedule: () => void;
}

const TOUR_TYPES = [
  {
    id: 'in_person',
    name: 'In-Person Tour',
    description: 'Meet with a leasing agent at the property',
    icon: MapPin,
    duration: 30
  },
  {
    id: 'virtual',
    name: 'Virtual Tour',
    description: 'Video call tour with a leasing agent',
    icon: Video,
    duration: 20
  },
  {
    id: 'self_guided',
    name: 'Self-Guided Tour',
    description: 'Tour on your own with a temporary access code',
    icon: Key,
    duration: 45
  }
];

const TIME_SLOTS: TimeSlot[] = [
  { time: '09:00', display: '9:00 AM', available: true },
  { time: '09:30', display: '9:30 AM', available: true },
  { time: '10:00', display: '10:00 AM', available: true },
  { time: '10:30', display: '10:30 AM', available: true },
  { time: '11:00', display: '11:00 AM', available: true },
  { time: '11:30', display: '11:30 AM', available: true },
  { time: '12:00', display: '12:00 PM', available: true },
  { time: '12:30', display: '12:30 PM', available: true },
  { time: '13:00', display: '1:00 PM', available: true },
  { time: '13:30', display: '1:30 PM', available: true },
  { time: '14:00', display: '2:00 PM', available: true },
  { time: '14:30', display: '2:30 PM', available: true },
  { time: '15:00', display: '3:00 PM', available: true },
  { time: '15:30', display: '3:30 PM', available: true },
  { time: '16:00', display: '4:00 PM', available: true },
  { time: '16:30', display: '4:30 PM', available: true },
  { time: '17:00', display: '5:00 PM', available: true }
];

export const ScheduleTourModal: React.FC<ScheduleTourModalProps> = ({
  lead,
  onClose,
  onSchedule
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [units, setUnits] = useState<Unit[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>(TIME_SLOTS);

  const [tourData, setTourData] = useState({
    tour_type: 'in_person',
    property_id: lead.property_id || '',
    unit_ids: [] as string[],
    selected_date: null as Date | null,
    selected_time: '',
    agent_id: lead.assigned_to || '',
    notes: '',
    send_confirmation: true,
    send_reminder: true
  });

  const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 0 }));

  useEffect(() => {
    loadData();
  }, [lead.property_id]);

  useEffect(() => {
    if (tourData.selected_date && tourData.agent_id) {
      loadAvailability();
    }
  }, [tourData.selected_date, tourData.agent_id]);

  const loadData = async () => {
    try {
      if (lead.property_id) {
        const unitsData = await propertiesApi.getUnits(lead.property_id);
        setUnits(unitsData.filter((u: Unit) => u.status === 'vacant' || u.status === 'available'));
      }
      const agentsData = await usersApi.getLeasingAgents();
      setAgents(agentsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const loadAvailability = async () => {
    try {
      // In production, this would check agent calendar availability
      // For now, we'll simulate some slots being unavailable
      const bookedSlots = ['10:00', '14:30', '16:00']; // Example booked slots
      setAvailableSlots(TIME_SLOTS.map(slot => ({
        ...slot,
        available: !bookedSlots.includes(slot.time)
      })));
    } catch (error) {
      console.error('Failed to load availability:', error);
    }
  };

  const handleChange = (field: string, value: any) => {
    setTourData(prev => ({ ...prev, [field]: value }));
  };

  const toggleUnit = (unitId: string) => {
    setTourData(prev => ({
      ...prev,
      unit_ids: prev.unit_ids.includes(unitId)
        ? prev.unit_ids.filter(id => id !== unitId)
        : [...prev.unit_ids, unitId]
    }));
  };

  const handleSubmit = async () => {
    if (!tourData.selected_date || !tourData.selected_time) {
      showToast('Please select a date and time', 'error');
      return;
    }

    try {
      setLoading(true);
      
      const scheduledDate = format(tourData.selected_date, 'yyyy-MM-dd');
      
      await crmApi.scheduleTour(lead.id, {
        property_id: tourData.property_id,
        unit_id: tourData.unit_ids[0], // Primary unit
        scheduled_date: scheduledDate,
        scheduled_time: tourData.selected_time,
        duration_minutes: TOUR_TYPES.find(t => t.id === tourData.tour_type)?.duration || 30,
        tour_type: tourData.tour_type as any,
        agent_id: tourData.agent_id,
        notes: tourData.notes
      });

      showToast('Tour scheduled successfully', 'success');
      onSchedule();
    } catch (error: any) {
      showToast(error.message || 'Failed to schedule tour', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getWeekDays = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push(addDays(currentWeekStart, i));
    }
    return days;
  };

  const selectedTourType = TOUR_TYPES.find(t => t.id === tourData.tour_type);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between bg-gradient-to-r from-violet-500 to-purple-600 text-white">
          <div>
            <h2 className="text-xl font-semibold">Schedule Tour</h2>
            <p className="text-sm text-violet-100">
              {lead.first_name} {lead.last_name}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Steps Indicator */}
        <div className="px-6 py-3 bg-gray-50 border-b">
          <div className="flex items-center justify-center gap-4">
            {[
              { num: 1, label: 'Tour Type' },
              { num: 2, label: 'Date & Time' },
              { num: 3, label: 'Details' }
            ].map((s, i) => (
              <React.Fragment key={s.num}>
                <div
                  className={`flex items-center gap-2 ${
                    step >= s.num ? 'text-violet-600' : 'text-gray-400'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
                      step >= s.num
                        ? 'bg-violet-600 text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {step > s.num ? <Check size={16} /> : s.num}
                  </div>
                  <span className="text-sm font-medium hidden sm:block">{s.label}</span>
                </div>
                {i < 2 && (
                  <div className={`w-12 h-0.5 ${step > s.num ? 'bg-violet-600' : 'bg-gray-200'}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-220px)]">
          {/* Step 1: Tour Type */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Tour Type</h3>
              
              <div className="grid gap-4">
                {TOUR_TYPES.map(type => (
                  <button
                    key={type.id}
                    onClick={() => handleChange('tour_type', type.id)}
                    className={`flex items-start gap-4 p-4 rounded-xl border-2 text-left transition ${
                      tourData.tour_type === type.id
                        ? 'border-violet-500 bg-violet-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`p-3 rounded-lg ${
                      tourData.tour_type === type.id
                        ? 'bg-violet-500 text-white'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      <type.icon size={24} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-gray-900">{type.name}</h4>
                        <span className="text-sm text-gray-500">{type.duration} min</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{type.description}</p>
                    </div>
                    {tourData.tour_type === type.id && (
                      <div className="w-6 h-6 bg-violet-500 rounded-full flex items-center justify-center">
                        <Check size={14} className="text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {/* Unit Selection */}
              {units.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Select Units to Show</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {units.map(unit => (
                      <button
                        key={unit.id}
                        onClick={() => toggleUnit(unit.id)}
                        className={`p-3 rounded-lg border text-left transition ${
                          tourData.unit_ids.includes(unit.id)
                            ? 'border-violet-500 bg-violet-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Unit {unit.unit_number}</span>
                          {tourData.unit_ids.includes(unit.id) && (
                            <Check size={16} className="text-violet-500" />
                          )}
                        </div>
                        <p className="text-sm text-gray-500">
                          {unit.bedrooms}BR / {unit.bathrooms}BA • {unit.sqft} sqft
                        </p>
                        <p className="text-sm font-medium text-violet-600">${unit.rent}/mo</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 2: Date & Time */}
          {step === 2 && (
            <div className="space-y-6">
              {/* Agent Selection */}
              {tourData.tour_type !== 'self_guided' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Select Agent</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {agents.map(agent => (
                      <button
                        key={agent.id}
                        onClick={() => handleChange('agent_id', agent.id)}
                        className={`p-3 rounded-lg border text-center transition ${
                          tourData.agent_id === agent.id
                            ? 'border-violet-500 bg-violet-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                          <User size={20} className="text-gray-500" />
                        </div>
                        <span className="font-medium text-sm">{agent.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Calendar */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Select Date</h3>
                <div className="border rounded-xl overflow-hidden">
                  {/* Calendar Header */}
                  <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b">
                    <button
                      onClick={() => setCurrentWeekStart(addDays(currentWeekStart, -7))}
                      className="p-1 hover:bg-gray-200 rounded"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <span className="font-medium">
                      {format(currentWeekStart, 'MMMM yyyy')}
                    </span>
                    <button
                      onClick={() => setCurrentWeekStart(addDays(currentWeekStart, 7))}
                      className="p-1 hover:bg-gray-200 rounded"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>

                  {/* Days Grid */}
                  <div className="grid grid-cols-7 gap-1 p-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                        {day}
                      </div>
                    ))}
                    {getWeekDays().map(day => {
                      const isPast = isBefore(day, new Date()) && !isToday(day);
                      const isSelected = tourData.selected_date && isSameDay(day, tourData.selected_date);

                      return (
                        <button
                          key={day.toISOString()}
                          onClick={() => !isPast && handleChange('selected_date', day)}
                          disabled={isPast}
                          className={`p-3 rounded-lg text-center transition ${
                            isPast
                              ? 'text-gray-300 cursor-not-allowed'
                              : isSelected
                              ? 'bg-violet-500 text-white'
                              : isToday(day)
                              ? 'bg-violet-100 text-violet-700 hover:bg-violet-200'
                              : 'hover:bg-gray-100'
                          }`}
                        >
                          <div className="text-lg font-medium">{format(day, 'd')}</div>
                          <div className="text-xs">{format(day, 'EEE')}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Time Slots */}
              {tourData.selected_date && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Select Time - {format(tourData.selected_date, 'EEEE, MMMM d')}
                  </h3>
                  <div className="grid grid-cols-4 gap-2">
                    {availableSlots.map(slot => (
                      <button
                        key={slot.time}
                        onClick={() => slot.available && handleChange('selected_time', slot.time)}
                        disabled={!slot.available}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                          !slot.available
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : tourData.selected_time === slot.time
                            ? 'bg-violet-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {slot.display}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Details */}
          {step === 3 && (
            <div className="space-y-6">
              {/* Summary */}
              <div className="bg-violet-50 rounded-xl p-4">
                <h3 className="font-semibold text-violet-900 mb-3">Tour Summary</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-violet-600">Tour Type</span>
                    <p className="font-medium text-violet-900">{selectedTourType?.name}</p>
                  </div>
                  <div>
                    <span className="text-violet-600">Duration</span>
                    <p className="font-medium text-violet-900">{selectedTourType?.duration} minutes</p>
                  </div>
                  <div>
                    <span className="text-violet-600">Date</span>
                    <p className="font-medium text-violet-900">
                      {tourData.selected_date && format(tourData.selected_date, 'EEEE, MMMM d, yyyy')}
                    </p>
                  </div>
                  <div>
                    <span className="text-violet-600">Time</span>
                    <p className="font-medium text-violet-900">
                      {TIME_SLOTS.find(s => s.time === tourData.selected_time)?.display}
                    </p>
                  </div>
                  {tourData.agent_id && tourData.tour_type !== 'self_guided' && (
                    <div className="col-span-2">
                      <span className="text-violet-600">Agent</span>
                      <p className="font-medium text-violet-900">
                        {agents.find(a => a.id === tourData.agent_id)?.name}
                      </p>
                    </div>
                  )}
                  {tourData.unit_ids.length > 0 && (
                    <div className="col-span-2">
                      <span className="text-violet-600">Units</span>
                      <p className="font-medium text-violet-900">
                        {tourData.unit_ids.map(id => {
                          const unit = units.find(u => u.id === id);
                          return unit ? `Unit ${unit.unit_number}` : '';
                        }).join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes for the Tour
                </label>
                <textarea
                  value={tourData.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 resize-none"
                  rows={3}
                  placeholder="Any special instructions or information for the tour..."
                />
              </div>

              {/* Notifications */}
              <div className="space-y-3">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={tourData.send_confirmation}
                    onChange={(e) => handleChange('send_confirmation', e.target.checked)}
                    className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                  />
                  <span className="text-sm text-gray-700">
                    Send confirmation email to {lead.email}
                  </span>
                </label>
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={tourData.send_reminder}
                    onChange={(e) => handleChange('send_reminder', e.target.checked)}
                    className="rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                  />
                  <span className="text-sm text-gray-700">
                    Send reminder 24 hours before the tour
                  </span>
                </label>
              </div>

              {/* Self-Guided Info */}
              {tourData.tour_type === 'self_guided' && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3">
                  <AlertCircle className="text-amber-500 flex-shrink-0" size={20} />
                  <div className="text-sm text-amber-800">
                    <p className="font-medium">Self-Guided Tour</p>
                    <p className="mt-1">
                      A unique access code will be generated and sent to the prospect.
                      The code will be valid for 1 hour from the scheduled time.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t bg-gray-50 flex items-center justify-between">
          <button
            onClick={() => step > 1 ? setStep(step - 1) : onClose()}
            className="px-4 py-2 text-gray-700 hover:text-gray-900"
          >
            {step > 1 ? 'Back' : 'Cancel'}
          </button>
          <div className="flex gap-2">
            {step < 3 ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={step === 2 && (!tourData.selected_date || !tourData.selected_time)}
                className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50"
              >
                {loading && <Loader2 size={18} className="animate-spin" />}
                <Calendar size={18} />
                Schedule Tour
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleTourModal;
