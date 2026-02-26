// Amenity Booking Component
// src/features/tenant-portal/AmenityBooking.tsx

import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Loader2,
  Info,
  AlertCircle
} from 'lucide-react';
import {
  format,
  startOfWeek,
  addDays,
  addWeeks,
  subWeeks,
  isSameDay,
  isToday,
  isBefore,
  startOfDay,
  parseISO
} from 'date-fns';
import { tenantApi } from '../../api/tenantApi';
import { useToast } from '../../hooks/useToast';
import { Badge } from '../../components/common';

interface Amenity {
  id: string;
  name: string;
  description: string;
  image_url?: string;
  hours: string;
  max_duration: number; // in hours
  max_capacity?: number;
  rules?: string[];
  reservable: boolean;
  available_slots?: TimeSlot[];
}

interface TimeSlot {
  start_time: string;
  end_time: string;
  available: boolean;
}

interface Reservation {
  id: string;
  amenity_id: string;
  amenity_name: string;
  date: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export const AmenityBooking: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [selectedAmenity, setSelectedAmenity] = useState<Amenity | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [weekStart, setWeekStart] = useState<Date>(startOfWeek(new Date()));
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    loadAmenities();
    loadReservations();
  }, []);

  useEffect(() => {
    if (selectedAmenity && selectedDate) {
      loadAvailability(selectedAmenity.id, selectedDate);
    }
  }, [selectedAmenity, selectedDate]);

  const loadAmenities = async () => {
    try {
      setLoading(true);
      const data = await tenantApi.getAmenities();
      setAmenities(data.amenities.filter(a => a.reservable));
      if (data.amenities.length > 0) {
        setSelectedAmenity(data.amenities[0]);
      }
    } catch (error) {
      showToast('Failed to load amenities', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadReservations = async () => {
    try {
      const data = await tenantApi.getAmenityReservations();
      setReservations(data.reservations);
    } catch (error) {
      console.error('Failed to load reservations:', error);
    }
  };

  const loadAvailability = async (amenityId: string, date: Date) => {
    try {
      // This would typically be a separate API call
      // For now, simulate availability
      const slots: TimeSlot[] = [];
      for (let hour = 6; hour < 22; hour++) {
        slots.push({
          start_time: `${hour.toString().padStart(2, '0')}:00`,
          end_time: `${(hour + 1).toString().padStart(2, '0')}:00`,
          available: Math.random() > 0.3 // Simulate 70% availability
        });
      }
      setSelectedAmenity(prev => prev ? { ...prev, available_slots: slots } : null);
    } catch (error) {
      console.error('Failed to load availability:', error);
    }
  };

  const handleBookSlot = async () => {
    if (!selectedAmenity || !selectedSlot) return;

    try {
      setBookingLoading(true);
      await tenantApi.createAmenityReservation({
        amenity_id: selectedAmenity.id,
        date: format(selectedDate, 'yyyy-MM-dd'),
        start_time: selectedSlot.start_time,
        end_time: selectedSlot.end_time
      });
      
      showToast('Reservation confirmed!', 'success');
      setShowConfirmation(true);
      setSelectedSlot(null);
      loadReservations();
      loadAvailability(selectedAmenity.id, selectedDate);
    } catch (error) {
      showToast('Failed to book reservation', 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleCancelReservation = async (id: string) => {
    try {
      await tenantApi.cancelAmenityReservation(id);
      showToast('Reservation cancelled', 'success');
      loadReservations();
    } catch (error) {
      showToast('Failed to cancel reservation', 'error');
    }
  };

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Book Amenities</h1>
          <p className="text-gray-500 mt-1">Reserve community amenities online</p>
        </div>

        <div className="grid grid-cols-4 gap-6">
          {/* Amenity Selection */}
          <div className="col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h2 className="font-semibold text-gray-900 mb-4">Amenities</h2>
              <div className="space-y-2">
                {amenities.map(amenity => (
                  <button
                    key={amenity.id}
                    onClick={() => {
                      setSelectedAmenity(amenity);
                      setSelectedSlot(null);
                    }}
                    className={`
                      w-full text-left p-3 rounded-lg transition
                      ${selectedAmenity?.id === amenity.id 
                        ? 'bg-violet-100 border-violet-300 border' 
                        : 'bg-gray-50 hover:bg-gray-100'
                      }
                    `}
                  >
                    <p className={`font-medium ${selectedAmenity?.id === amenity.id ? 'text-violet-900' : 'text-gray-900'}`}>
                      {amenity.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{amenity.hours}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* My Reservations */}
            {reservations.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-4 mt-6">
                <h2 className="font-semibold text-gray-900 mb-4">My Reservations</h2>
                <div className="space-y-3">
                  {reservations.filter(r => r.status !== 'cancelled').slice(0, 5).map(reservation => (
                    <div key={reservation.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-medium text-gray-900 text-sm">{reservation.amenity_name}</p>
                        <button
                          onClick={() => handleCancelReservation(reservation.id)}
                          className="text-red-500 hover:text-red-600"
                        >
                          <X size={14} />
                        </button>
                      </div>
                      <p className="text-xs text-gray-500">
                        {format(parseISO(reservation.date), 'MMM d')} • {reservation.start_time} - {reservation.end_time}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Calendar & Time Slots */}
          <div className="col-span-2">
            <div className="bg-white rounded-xl shadow-sm p-6">
              {/* Week Navigation */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={() => setWeekStart(subWeeks(weekStart, 1))}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <ChevronLeft size={20} />
                </button>
                <h3 className="font-semibold text-gray-900">
                  {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
                </h3>
                <button
                  onClick={() => setWeekStart(addWeeks(weekStart, 1))}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              {/* Week Days */}
              <div className="grid grid-cols-7 gap-2 mb-6">
                {weekDays.map(day => {
                  const isSelected = isSameDay(day, selectedDate);
                  const isPast = isBefore(day, startOfDay(new Date()));
                  
                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => !isPast && setSelectedDate(day)}
                      disabled={isPast}
                      className={`
                        p-3 rounded-lg text-center transition
                        ${isSelected 
                          ? 'bg-violet-600 text-white' 
                          : isPast 
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'hover:bg-gray-100'
                        }
                      `}
                    >
                      <p className="text-xs font-medium mb-1">
                        {format(day, 'EEE')}
                      </p>
                      <p className={`text-lg font-bold ${isToday(day) && !isSelected ? 'text-violet-600' : ''}`}>
                        {format(day, 'd')}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Time Slots */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">
                  Available Times - {format(selectedDate, 'EEEE, MMMM d')}
                </h4>
                {selectedAmenity?.available_slots ? (
                  <div className="grid grid-cols-4 gap-2">
                    {selectedAmenity.available_slots.map(slot => (
                      <button
                        key={slot.start_time}
                        onClick={() => slot.available && setSelectedSlot(slot)}
                        disabled={!slot.available}
                        className={`
                          p-2 rounded-lg text-sm font-medium transition
                          ${selectedSlot?.start_time === slot.start_time
                            ? 'bg-violet-600 text-white'
                            : slot.available
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          }
                        `}
                      >
                        {slot.start_time}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Clock className="mx-auto mb-2 text-gray-300" size={32} />
                    <p>Select an amenity to view availability</p>
                  </div>
                )}
              </div>

              {/* Book Button */}
              {selectedSlot && (
                <div className="mt-6 p-4 bg-violet-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-violet-900">
                        {selectedAmenity?.name} - {format(selectedDate, 'MMM d')}
                      </p>
                      <p className="text-sm text-violet-700">
                        {selectedSlot.start_time} - {selectedSlot.end_time}
                      </p>
                    </div>
                    <button
                      onClick={handleBookSlot}
                      disabled={bookingLoading}
                      className="px-6 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
                    >
                      {bookingLoading ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Check size={16} />
                      )}
                      Book Now
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Amenity Details */}
          <div className="col-span-1">
            {selectedAmenity && (
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                {selectedAmenity.image_url && (
                  <img
                    src={selectedAmenity.image_url}
                    alt={selectedAmenity.name}
                    className="w-full h-40 object-cover"
                  />
                )}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">{selectedAmenity.name}</h3>
                  <p className="text-sm text-gray-500 mb-4">{selectedAmenity.description}</p>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock size={16} className="text-gray-400" />
                      <span>{selectedAmenity.hours}</span>
                    </div>
                    {selectedAmenity.max_capacity && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Users size={16} className="text-gray-400" />
                        <span>Max {selectedAmenity.max_capacity} people</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar size={16} className="text-gray-400" />
                      <span>Max {selectedAmenity.max_duration} hour booking</span>
                    </div>
                  </div>

                  {selectedAmenity.rules && selectedAmenity.rules.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center gap-1">
                        <Info size={14} />
                        Rules
                      </h4>
                      <ul className="text-xs text-gray-500 space-y-1">
                        {selectedAmenity.rules.map((rule, idx) => (
                          <li key={idx}>• {rule}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Confirmation Modal */}
        {showConfirmation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={() => setShowConfirmation(false)} />
            <div className="relative bg-white rounded-xl shadow-2xl p-8 max-w-md mx-4 text-center">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="text-emerald-600" size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Reservation Confirmed!</h3>
              <p className="text-gray-500 mb-6">
                Your reservation has been successfully booked. You will receive a confirmation email shortly.
              </p>
              <button
                onClick={() => setShowConfirmation(false)}
                className="px-6 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AmenityBooking;
