// Amenity Reservations & Community Features
// src/features/amenities/AmenitiesPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Table, TableHead, TableRow, TableHeader, TableBody, TableCell } from '../../components/ui/Table';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatCurrency, formatDate } from '../../lib/utils';

interface Amenity {
  id: string;
  name: string;
  type: 'clubhouse' | 'pool' | 'gym' | 'bbq' | 'theater' | 'guest_parking' | 'conference' | 'other';
  property_id: string;
  property_name: string;
  description: string;
  capacity?: number;
  requires_reservation: boolean;
  reservation_fee?: number;
  deposit?: number;
  advance_booking_days: number;
  max_duration_hours: number;
  rules?: string;
  hours_of_operation?: string;
  photos: string[];
  status: 'available' | 'maintenance' | 'closed';
}

interface Reservation {
  id: string;
  amenity_id: string;
  amenity_name: string;
  property_name: string;
  tenant_id: string;
  tenant_name: string;
  unit_number: string;
  date: string;
  start_time: string;
  end_time: string;
  guests: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  fee_amount?: number;
  deposit_amount?: number;
  deposit_status?: 'held' | 'refunded' | 'forfeited';
  notes?: string;
  created_at: string;
}

interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  property_id: string;
  property_name: string;
  date: string;
  start_time: string;
  end_time: string;
  location: string;
  rsvp_required: boolean;
  max_attendees?: number;
  current_rsvps: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
}

export function AmenitiesPage() {
  const [activeTab, setActiveTab] = useState('amenities');
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAmenityModal, setShowAmenityModal] = useState(false);
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedAmenity, setSelectedAmenity] = useState<Amenity | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setAmenities([
        {
          id: '1',
          name: 'Clubhouse',
          type: 'clubhouse',
          property_id: '1',
          property_name: 'Sunset Apartments',
          description: 'Spacious clubhouse with full kitchen, seating for 50, and entertainment system',
          capacity: 50,
          requires_reservation: true,
          reservation_fee: 100,
          deposit: 250,
          advance_booking_days: 30,
          max_duration_hours: 6,
          rules: 'No loud music after 10pm. Cleanup required.',
          hours_of_operation: '8am - 10pm',
          photos: [],
          status: 'available',
        },
        {
          id: '2',
          name: 'Pool & Hot Tub',
          type: 'pool',
          property_id: '1',
          property_name: 'Sunset Apartments',
          description: 'Heated pool and hot tub with lounge area',
          requires_reservation: false,
          advance_booking_days: 0,
          max_duration_hours: 0,
          hours_of_operation: '6am - 10pm',
          photos: [],
          status: 'available',
        },
        {
          id: '3',
          name: 'Fitness Center',
          type: 'gym',
          property_id: '1',
          property_name: 'Sunset Apartments',
          description: 'Full gym with cardio equipment, free weights, and yoga studio',
          requires_reservation: false,
          advance_booking_days: 0,
          max_duration_hours: 0,
          hours_of_operation: '24/7',
          photos: [],
          status: 'available',
        },
        {
          id: '4',
          name: 'BBQ Area',
          type: 'bbq',
          property_id: '1',
          property_name: 'Sunset Apartments',
          description: '4 BBQ grills with picnic tables',
          capacity: 20,
          requires_reservation: true,
          reservation_fee: 0,
          advance_booking_days: 14,
          max_duration_hours: 4,
          hours_of_operation: '10am - 9pm',
          photos: [],
          status: 'available',
        },
        {
          id: '5',
          name: 'Conference Room',
          type: 'conference',
          property_id: '2',
          property_name: 'Parkview Residences',
          description: 'Professional conference room with AV equipment',
          capacity: 12,
          requires_reservation: true,
          reservation_fee: 25,
          advance_booking_days: 7,
          max_duration_hours: 4,
          hours_of_operation: '8am - 8pm',
          photos: [],
          status: 'available',
        },
      ]);

      setReservations([
        {
          id: '1',
          amenity_id: '1',
          amenity_name: 'Clubhouse',
          property_name: 'Sunset Apartments',
          tenant_id: '1',
          tenant_name: 'John Smith',
          unit_number: '101',
          date: '2026-01-18',
          start_time: '14:00',
          end_time: '20:00',
          guests: 30,
          status: 'confirmed',
          fee_amount: 100,
          deposit_amount: 250,
          deposit_status: 'held',
          notes: 'Birthday party',
          created_at: '2026-01-10',
        },
        {
          id: '2',
          amenity_id: '4',
          amenity_name: 'BBQ Area',
          property_name: 'Sunset Apartments',
          tenant_id: '2',
          tenant_name: 'Sarah Johnson',
          unit_number: '203',
          date: '2026-01-14',
          start_time: '12:00',
          end_time: '16:00',
          guests: 8,
          status: 'confirmed',
          created_at: '2026-01-12',
        },
        {
          id: '3',
          amenity_id: '1',
          amenity_name: 'Clubhouse',
          property_name: 'Sunset Apartments',
          tenant_id: '3',
          tenant_name: 'Mike Brown',
          unit_number: '305',
          date: '2026-01-25',
          start_time: '10:00',
          end_time: '14:00',
          guests: 15,
          status: 'pending',
          fee_amount: 100,
          deposit_amount: 250,
          notes: 'Baby shower',
          created_at: '2026-01-12',
        },
      ]);

      setEvents([
        {
          id: '1',
          title: 'Community Movie Night',
          description: 'Join us for a screening of "The Great Outdoors" with free popcorn!',
          property_id: '1',
          property_name: 'Sunset Apartments',
          date: '2026-01-17',
          start_time: '19:00',
          end_time: '21:30',
          location: 'Clubhouse',
          rsvp_required: true,
          max_attendees: 40,
          current_rsvps: 28,
          status: 'upcoming',
        },
        {
          id: '2',
          title: 'Resident Appreciation BBQ',
          description: 'Annual resident appreciation event with food, music, and prizes',
          property_id: '1',
          property_name: 'Sunset Apartments',
          date: '2026-02-08',
          start_time: '12:00',
          end_time: '16:00',
          location: 'Pool & BBQ Area',
          rsvp_required: true,
          max_attendees: 100,
          current_rsvps: 45,
          status: 'upcoming',
        },
        {
          id: '3',
          title: 'Yoga in the Park',
          description: 'Free weekly yoga class for residents',
          property_id: '2',
          property_name: 'Parkview Residences',
          date: '2026-01-15',
          start_time: '09:00',
          end_time: '10:00',
          location: 'Courtyard',
          rsvp_required: false,
          status: 'upcoming',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getAmenityIcon = (type: Amenity['type']) => {
    const icons = {
      clubhouse: '🏛️',
      pool: '🏊',
      gym: '💪',
      bbq: '🍖',
      theater: '🎬',
      guest_parking: '🚗',
      conference: '📊',
      other: '✨',
    };
    return icons[type];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Amenities & Community"
        description="Manage amenities, reservations, and community events"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowEventModal(true)}>
              + Create Event
            </Button>
            <Button onClick={() => setShowAmenityModal(true)}>
              + Add Amenity
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total Amenities</p>
          <p className="text-2xl font-bold">{amenities.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Reservations</p>
          <p className="text-2xl font-bold text-yellow-600">
            {reservations.filter(r => r.status === 'pending').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Upcoming Events</p>
          <p className="text-2xl font-bold text-blue-600">
            {events.filter(e => e.status === 'upcoming').length}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Deposits Held</p>
          <p className="text-2xl font-bold text-green-600">
            {formatCurrency(reservations.filter(r => r.deposit_status === 'held').reduce((sum, r) => sum + (r.deposit_amount || 0), 0))}
          </p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="amenities">Amenities</Tab>
          <Tab value="reservations">Reservations</Tab>
          <Tab value="calendar">Calendar</Tab>
          <Tab value="events">Community Events</Tab>
        </TabList>

        {/* Amenities Tab */}
        <TabPanel value="amenities">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {amenities.map((amenity) => (
              <Card key={amenity.id} className="overflow-hidden">
                <div className="h-32 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                  <span className="text-6xl">{getAmenityIcon(amenity.type)}</span>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold">{amenity.name}</h3>
                      <p className="text-sm text-gray-500">{amenity.property_name}</p>
                    </div>
                    <Badge variant={amenity.status === 'available' ? 'success' : 'warning'}>
                      {amenity.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{amenity.description}</p>
                  <div className="space-y-1 text-sm text-gray-500">
                    {amenity.capacity && <p>👥 Capacity: {amenity.capacity}</p>}
                    {amenity.hours_of_operation && <p>🕐 Hours: {amenity.hours_of_operation}</p>}
                    {amenity.requires_reservation && (
                      <p>📅 Reservation required {amenity.reservation_fee ? `(${formatCurrency(amenity.reservation_fee)})` : '(Free)'}</p>
                    )}
                  </div>
                  <div className="flex gap-2 mt-4">
                    {amenity.requires_reservation && (
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => {
                          setSelectedAmenity(amenity);
                          setShowReservationModal(true);
                        }}
                      >
                        Reserve
                      </Button>
                    )}
                    <Button variant="outline" size="sm" className="flex-1">Manage</Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabPanel>

        {/* Reservations Tab */}
        <TabPanel value="reservations">
          <Card>
            <CardHeader 
              title="Reservations"
              action={
                <div className="flex gap-2">
                  <Select
                    options={[
                      { value: 'all', label: 'All Status' },
                      { value: 'pending', label: 'Pending' },
                      { value: 'confirmed', label: 'Confirmed' },
                      { value: 'completed', label: 'Completed' },
                    ]}
                    className="w-32"
                  />
                  <Button size="sm" onClick={() => setShowReservationModal(true)}>+ New Reservation</Button>
                </div>
              }
            />

            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Amenity</TableHeader>
                  <TableHeader>Tenant</TableHeader>
                  <TableHeader>Date & Time</TableHeader>
                  <TableHeader>Guests</TableHeader>
                  <TableHeader>Fee</TableHeader>
                  <TableHeader>Deposit</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {reservations.map((reservation) => (
                  <TableRow key={reservation.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{reservation.amenity_name}</p>
                        <p className="text-sm text-gray-500">{reservation.property_name}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{reservation.tenant_name}</p>
                        <p className="text-sm text-gray-500">Unit {reservation.unit_number}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p>{formatDate(reservation.date)}</p>
                        <p className="text-sm text-gray-500">{reservation.start_time} - {reservation.end_time}</p>
                      </div>
                    </TableCell>
                    <TableCell>{reservation.guests}</TableCell>
                    <TableCell>{reservation.fee_amount ? formatCurrency(reservation.fee_amount) : '-'}</TableCell>
                    <TableCell>
                      {reservation.deposit_amount ? (
                        <div>
                          <p>{formatCurrency(reservation.deposit_amount)}</p>
                          <Badge variant={reservation.deposit_status === 'held' ? 'warning' : 'success'} size="sm">
                            {reservation.deposit_status}
                          </Badge>
                        </div>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        reservation.status === 'confirmed' ? 'success' :
                        reservation.status === 'pending' ? 'warning' :
                        reservation.status === 'completed' ? 'info' : 'gray'
                      }>
                        {reservation.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {reservation.status === 'pending' && (
                          <>
                            <Button variant="outline" size="sm">Approve</Button>
                            <Button variant="ghost" size="sm">Deny</Button>
                          </>
                        )}
                        {reservation.status === 'confirmed' && (
                          <Button variant="ghost" size="sm">Cancel</Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Calendar Tab */}
        <TabPanel value="calendar">
          <Card>
            <CardHeader title="Reservation Calendar" />
            <div className="h-96 bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <p className="text-4xl mb-2">📅</p>
                <p className="text-gray-500">Calendar view of amenity reservations</p>
              </div>
            </div>
          </Card>
        </TabPanel>

        {/* Community Events Tab */}
        <TabPanel value="events">
          <div className="space-y-4">
            {events.map((event) => (
              <Card key={event.id}>
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 bg-blue-100 rounded-lg flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-blue-600">
                      {new Date(event.date).getDate()}
                    </span>
                    <span className="text-xs text-blue-600">
                      {new Date(event.date).toLocaleString('default', { month: 'short' })}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">{event.title}</h3>
                        <p className="text-sm text-gray-500">
                          {event.property_name} • {event.location}
                        </p>
                      </div>
                      <Badge variant={event.status === 'upcoming' ? 'info' : 'gray'}>
                        {event.status}
                      </Badge>
                    </div>
                    <p className="text-gray-600 mt-2">{event.description}</p>
                    <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                      <span>🕐 {event.start_time} - {event.end_time}</span>
                      {event.rsvp_required && (
                        <span>👥 {event.current_rsvps}{event.max_attendees && `/${event.max_attendees}`} RSVPs</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button variant="outline" size="sm">Edit</Button>
                    <Button variant="outline" size="sm">View RSVPs</Button>
                  </div>
                </div>
              </Card>
            ))}

            <Card className="border-dashed border-2 text-center py-8">
              <p className="text-gray-500 mb-4">Create a new community event</p>
              <Button variant="outline" onClick={() => setShowEventModal(true)}>+ Create Event</Button>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Add Amenity Modal */}
      <Modal 
        isOpen={showAmenityModal} 
        onClose={() => setShowAmenityModal(false)}
        title="Add Amenity"
      >
        <div className="space-y-4">
          <Input label="Amenity Name *" placeholder="e.g., Clubhouse, Pool" />
          <Select
            label="Type *"
            options={[
              { value: 'clubhouse', label: '🏛️ Clubhouse' },
              { value: 'pool', label: '🏊 Pool' },
              { value: 'gym', label: '💪 Gym' },
              { value: 'bbq', label: '🍖 BBQ Area' },
              { value: 'theater', label: '🎬 Theater' },
              { value: 'conference', label: '📊 Conference Room' },
              { value: 'other', label: '✨ Other' },
            ]}
          />
          <Select
            label="Property *"
            options={[
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea className="w-full p-2 border rounded-lg" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Capacity" type="number" placeholder="Max people" />
            <Input label="Hours of Operation" placeholder="e.g., 8am - 10pm" />
          </div>
          <div>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded" />
              <span>Requires Reservation</span>
            </label>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Reservation Fee" type="number" placeholder="$" />
            <Input label="Deposit" type="number" placeholder="$" />
            <Input label="Advance Days" type="number" placeholder="30" />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowAmenityModal(false)}>Cancel</Button>
            <Button>Add Amenity</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Create Reservation Modal */}
      <Modal 
        isOpen={showReservationModal} 
        onClose={() => { setShowReservationModal(false); setSelectedAmenity(null); }}
        title={selectedAmenity ? `Reserve ${selectedAmenity.name}` : 'New Reservation'}
      >
        <div className="space-y-4">
          {!selectedAmenity && (
            <Select
              label="Amenity *"
              options={[
                { value: '', label: 'Select amenity...' },
                ...amenities.filter(a => a.requires_reservation).map(a => ({
                  value: a.id,
                  label: `${getAmenityIcon(a.type)} ${a.name} - ${a.property_name}`
                }))
              ]}
            />
          )}
          <Select
            label="Tenant *"
            options={[
              { value: '', label: 'Select tenant...' },
              { value: '1', label: 'John Smith (Unit 101)' },
              { value: '2', label: 'Sarah Johnson (Unit 203)' },
              { value: '3', label: 'Mike Brown (Unit 305)' },
            ]}
          />
          <Input label="Date *" type="date" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Time *" type="time" />
            <Input label="End Time *" type="time" />
          </div>
          <Input label="Number of Guests *" type="number" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full p-2 border rounded-lg" rows={2} placeholder="Purpose of reservation..." />
          </div>
          {selectedAmenity && (selectedAmenity.reservation_fee || selectedAmenity.deposit) && (
            <div className="p-3 bg-gray-50 rounded-lg space-y-1">
              {selectedAmenity.reservation_fee && (
                <div className="flex justify-between">
                  <span>Reservation Fee:</span>
                  <span className="font-medium">{formatCurrency(selectedAmenity.reservation_fee)}</span>
                </div>
              )}
              {selectedAmenity.deposit && (
                <div className="flex justify-between">
                  <span>Security Deposit:</span>
                  <span className="font-medium">{formatCurrency(selectedAmenity.deposit)}</span>
                </div>
              )}
            </div>
          )}
          <ModalFooter>
            <Button variant="outline" onClick={() => { setShowReservationModal(false); setSelectedAmenity(null); }}>Cancel</Button>
            <Button>Create Reservation</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Create Event Modal */}
      <Modal 
        isOpen={showEventModal} 
        onClose={() => setShowEventModal(false)}
        title="Create Community Event"
      >
        <div className="space-y-4">
          <Input label="Event Title *" placeholder="e.g., Movie Night" />
          <Select
            label="Property *"
            options={[
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea className="w-full p-2 border rounded-lg" rows={3} />
          </div>
          <Input label="Location *" placeholder="e.g., Clubhouse, Pool Area" />
          <Input label="Date *" type="date" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Time *" type="time" />
            <Input label="End Time *" type="time" />
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded" />
              <span>RSVP Required</span>
            </label>
            <Input label="Max Attendees" type="number" className="w-32" />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowEventModal(false)}>Cancel</Button>
            <Button>Create Event</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default AmenitiesPage;
