// Amenity Reservations
// src/features/amenities/AmenityReservationsPage.tsx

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
import { formatCurrency, formatDate, formatRelativeTime } from '../../lib/utils';

interface Amenity {
  id: string;
  name: string;
  type: 'clubhouse' | 'pool' | 'gym' | 'bbq' | 'court' | 'room' | 'parking' | 'other';
  property_id: string;
  property_name: string;
  capacity?: number;
  requires_deposit: boolean;
  deposit_amount?: number;
  hourly_rate?: number;
  min_hours: number;
  max_hours: number;
  rules: string[];
  available_hours: { start: string; end: string };
  photos?: string[];
  status: 'available' | 'maintenance' | 'closed';
}

interface Reservation {
  id: string;
  amenity_id: string;
  amenity_name: string;
  tenant_id: string;
  tenant_name: string;
  tenant_unit: string;
  date: string;
  start_time: string;
  end_time: string;
  guests: number;
  deposit_paid: boolean;
  deposit_amount?: number;
  total_cost: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes?: string;
  created_at: string;
}

export function AmenityReservationsPage() {
  const [activeTab, setActiveTab] = useState('calendar');
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [showAmenityModal, setShowAmenityModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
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
          capacity: 50,
          requires_deposit: true,
          deposit_amount: 200,
          hourly_rate: 0,
          min_hours: 2,
          max_hours: 6,
          rules: ['No smoking', 'Clean up after event', 'Music off by 10pm', 'Max 50 guests'],
          available_hours: { start: '08:00', end: '22:00' },
          status: 'available',
        },
        {
          id: '2',
          name: 'Pool Area',
          type: 'pool',
          property_id: '1',
          property_name: 'Sunset Apartments',
          capacity: 30,
          requires_deposit: false,
          min_hours: 1,
          max_hours: 3,
          rules: ['Residents only', 'Children must be supervised', 'No glass containers'],
          available_hours: { start: '06:00', end: '21:00' },
          status: 'available',
        },
        {
          id: '3',
          name: 'Tennis Court',
          type: 'court',
          property_id: '1',
          property_name: 'Sunset Apartments',
          capacity: 4,
          requires_deposit: false,
          hourly_rate: 10,
          min_hours: 1,
          max_hours: 2,
          rules: ['Proper tennis attire required', 'Clean up after use'],
          available_hours: { start: '07:00', end: '20:00' },
          status: 'available',
        },
        {
          id: '4',
          name: 'BBQ Area',
          type: 'bbq',
          property_id: '1',
          property_name: 'Sunset Apartments',
          capacity: 15,
          requires_deposit: true,
          deposit_amount: 50,
          min_hours: 2,
          max_hours: 4,
          rules: ['Clean grill after use', 'Dispose of coals properly'],
          available_hours: { start: '10:00', end: '21:00' },
          status: 'available',
        },
        {
          id: '5',
          name: 'Guest Parking',
          type: 'parking',
          property_id: '1',
          property_name: 'Sunset Apartments',
          capacity: 10,
          requires_deposit: false,
          min_hours: 1,
          max_hours: 24,
          rules: ['Display guest pass on dashboard', 'Max 3 days per reservation'],
          available_hours: { start: '00:00', end: '23:59' },
          status: 'available',
        },
      ]);

      setReservations([
        {
          id: '1',
          amenity_id: '1',
          amenity_name: 'Clubhouse',
          tenant_id: '1',
          tenant_name: 'John Smith',
          tenant_unit: '101',
          date: '2026-01-15',
          start_time: '18:00',
          end_time: '22:00',
          guests: 25,
          deposit_paid: true,
          deposit_amount: 200,
          total_cost: 0,
          status: 'confirmed',
          notes: 'Birthday party',
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '2',
          amenity_id: '3',
          amenity_name: 'Tennis Court',
          tenant_id: '2',
          tenant_name: 'Sarah Johnson',
          tenant_unit: '203',
          date: '2026-01-12',
          start_time: '10:00',
          end_time: '12:00',
          guests: 2,
          deposit_paid: false,
          total_cost: 20,
          status: 'confirmed',
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '3',
          amenity_id: '2',
          amenity_name: 'Pool Area',
          tenant_id: '3',
          tenant_name: 'Mike Brown',
          tenant_unit: '305',
          date: '2026-01-12',
          start_time: '14:00',
          end_time: '16:00',
          guests: 5,
          deposit_paid: false,
          total_cost: 0,
          status: 'pending',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getAmenityIcon = (type: Amenity['type']) => {
    const icons: Record<string, string> = {
      clubhouse: '🏛️',
      pool: '🏊',
      gym: '🏋️',
      bbq: '🍖',
      court: '🎾',
      room: '🚪',
      parking: '🅿️',
      other: '📍',
    };
    return icons[type];
  };

  const getStatusBadge = (status: Reservation['status']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray'; label: string }> = {
      pending: { variant: 'warning', label: 'Pending' },
      confirmed: { variant: 'success', label: 'Confirmed' },
      cancelled: { variant: 'gray', label: 'Cancelled' },
      completed: { variant: 'info', label: 'Completed' },
    };
    return config[status];
  };

  const todayReservations = reservations.filter(r => r.date === new Date().toISOString().split('T')[0]);
  const pendingCount = reservations.filter(r => r.status === 'pending').length;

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
        title="Amenity Reservations"
        description="Manage community amenities and bookings"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowAmenityModal(true)}>
              + Add Amenity
            </Button>
            <Button onClick={() => setShowReservationModal(true)}>
              + New Reservation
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
          <p className="text-sm text-gray-500">Today's Reservations</p>
          <p className="text-2xl font-bold text-blue-600">{todayReservations.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Pending Approval</p>
          <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">This Month</p>
          <p className="text-2xl font-bold text-green-600">{reservations.length}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="calendar">Calendar</Tab>
          <Tab value="reservations">Reservations</Tab>
          <Tab value="amenities">Amenities</Tab>
          <Tab value="settings">Settings</Tab>
        </TabList>

        {/* Calendar Tab */}
        <TabPanel value="calendar">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Calendar View */}
            <Card className="lg:col-span-3">
              <CardHeader 
                title="Reservation Calendar"
                action={
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">← Prev</Button>
                    <span className="px-3 py-1 font-medium">January 2026</span>
                    <Button variant="outline" size="sm">Next →</Button>
                  </div>
                }
              />
              <div className="h-96 bg-gray-50 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <p className="text-4xl mb-2">📅</p>
                  <p className="text-gray-500">Full calendar view with reservation slots</p>
                </div>
              </div>
            </Card>

            {/* Daily View */}
            <Card>
              <CardHeader title={`${formatDate(selectedDate)}`} />
              <div className="space-y-3">
                {reservations.filter(r => r.date === selectedDate).length > 0 ? (
                  reservations.filter(r => r.date === selectedDate).map((res) => (
                    <div key={res.id} className="p-3 border rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <span>{getAmenityIcon(amenities.find(a => a.id === res.amenity_id)?.type || 'other')}</span>
                        <span className="font-medium">{res.amenity_name}</span>
                      </div>
                      <p className="text-sm text-gray-500">
                        {res.start_time} - {res.end_time}
                      </p>
                      <p className="text-sm">{res.tenant_name} (Unit {res.tenant_unit})</p>
                      <Badge variant={getStatusBadge(res.status).variant} size="sm" className="mt-2">
                        {getStatusBadge(res.status).label}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 text-center py-4">No reservations</p>
                )}
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Reservations Tab */}
        <TabPanel value="reservations">
          <Card>
            <CardHeader 
              title="All Reservations"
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
                  <Select
                    options={[
                      { value: 'all', label: 'All Amenities' },
                      ...amenities.map(a => ({ value: a.id, label: a.name }))
                    ]}
                    className="w-40"
                  />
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
                  <TableHeader>Deposit</TableHeader>
                  <TableHeader>Status</TableHeader>
                  <TableHeader></TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {reservations.map((res) => {
                  const amenity = amenities.find(a => a.id === res.amenity_id);
                  const statusConfig = getStatusBadge(res.status);
                  return (
                    <TableRow key={res.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span>{getAmenityIcon(amenity?.type || 'other')}</span>
                          <span>{res.amenity_name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{res.tenant_name}</p>
                          <p className="text-sm text-gray-500">Unit {res.tenant_unit}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p>{formatDate(res.date)}</p>
                          <p className="text-sm text-gray-500">{res.start_time} - {res.end_time}</p>
                        </div>
                      </TableCell>
                      <TableCell>{res.guests}</TableCell>
                      <TableCell>
                        {res.deposit_amount ? (
                          <span className={res.deposit_paid ? 'text-green-600' : 'text-yellow-600'}>
                            {formatCurrency(res.deposit_amount)}
                            {res.deposit_paid ? ' ✓' : ' (pending)'}
                          </span>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {res.status === 'pending' && (
                            <>
                              <Button variant="outline" size="sm">Approve</Button>
                              <Button variant="ghost" size="sm">Deny</Button>
                            </>
                          )}
                          {res.status === 'confirmed' && (
                            <Button variant="ghost" size="sm">Cancel</Button>
                          )}
                          <Button variant="ghost" size="sm">View</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabPanel>

        {/* Amenities Tab */}
        <TabPanel value="amenities">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {amenities.map((amenity) => (
              <Card key={amenity.id} className="hover:border-blue-300 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{getAmenityIcon(amenity.type)}</span>
                    <div>
                      <h4 className="font-semibold">{amenity.name}</h4>
                      <p className="text-sm text-gray-500">{amenity.property_name}</p>
                    </div>
                  </div>
                  <Badge variant={amenity.status === 'available' ? 'success' : 'warning'}>
                    {amenity.status}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  {amenity.capacity && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Capacity</span>
                      <span>{amenity.capacity} people</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-500">Hours</span>
                    <span>{amenity.available_hours.start} - {amenity.available_hours.end}</span>
                  </div>
                  {amenity.requires_deposit && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Deposit</span>
                      <span>{formatCurrency(amenity.deposit_amount || 0)}</span>
                    </div>
                  )}
                  {amenity.hourly_rate && amenity.hourly_rate > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Hourly Rate</span>
                      <span>{formatCurrency(amenity.hourly_rate)}/hr</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t">
                  <p className="text-xs text-gray-400 mb-2">Rules:</p>
                  <div className="flex flex-wrap gap-1">
                    {amenity.rules.slice(0, 2).map((rule, i) => (
                      <Badge key={i} variant="gray" size="sm">{rule}</Badge>
                    ))}
                    {amenity.rules.length > 2 && (
                      <Badge variant="gray" size="sm">+{amenity.rules.length - 2} more</Badge>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => {
                    setSelectedAmenity(amenity);
                    setShowReservationModal(true);
                  }}>
                    Reserve
                  </Button>
                  <Button variant="ghost" size="sm">Edit</Button>
                </div>
              </Card>
            ))}
          </div>
        </TabPanel>

        {/* Settings Tab */}
        <TabPanel value="settings">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title="Reservation Settings" />
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Require Approval</p>
                    <p className="text-sm text-gray-500">Admin must approve all reservations</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-9 h-5 bg-gray-200 peer-checked:bg-blue-600 rounded-full peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Allow Same-Day Booking</p>
                    <p className="text-sm text-gray-500">Tenants can book for today</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-9 h-5 bg-gray-200 peer-checked:bg-blue-600 rounded-full peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Send Reminders</p>
                    <p className="text-sm text-gray-500">Email reminder 24 hours before</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-9 h-5 bg-gray-200 peer-checked:bg-blue-600 rounded-full peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                  </label>
                </div>
                <Input label="Max Advance Booking (days)" type="number" defaultValue="30" />
                <Input label="Cancellation Policy (hours notice)" type="number" defaultValue="24" />
              </div>
            </Card>

            <Card>
              <CardHeader title="Notification Templates" />
              <div className="space-y-3">
                {[
                  { name: 'Reservation Confirmed', type: 'email' },
                  { name: 'Reservation Reminder', type: 'email' },
                  { name: 'Reservation Cancelled', type: 'email' },
                  { name: 'Deposit Required', type: 'email' },
                ].map((template) => (
                  <div key={template.name} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{template.name}</p>
                      <Badge variant="gray" size="sm">{template.type}</Badge>
                    </div>
                    <Button variant="ghost" size="sm">Edit</Button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>
      </Tabs>

      {/* Reservation Modal */}
      <Modal 
        isOpen={showReservationModal} 
        onClose={() => { setShowReservationModal(false); setSelectedAmenity(null); }}
        title="New Reservation"
      >
        <div className="space-y-4">
          <Select
            label="Amenity *"
            options={[
              { value: '', label: 'Select amenity...' },
              ...amenities.map(a => ({ value: a.id, label: `${getAmenityIcon(a.type)} ${a.name}` }))
            ]}
            value={selectedAmenity?.id || ''}
          />
          <Select
            label="Tenant *"
            options={[
              { value: '', label: 'Select tenant...' },
              { value: '1', label: 'John Smith - Unit 101' },
              { value: '2', label: 'Sarah Johnson - Unit 203' },
              { value: '3', label: 'Mike Brown - Unit 305' },
            ]}
          />
          <div className="grid grid-cols-3 gap-4">
            <Input label="Date *" type="date" />
            <Input label="Start Time *" type="time" />
            <Input label="End Time *" type="time" />
          </div>
          <Input label="Number of Guests" type="number" defaultValue="1" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full p-2 border rounded-lg" rows={3} placeholder="Event details or special requests..." />
          </div>
          {selectedAmenity?.requires_deposit && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                ⚠️ This amenity requires a {formatCurrency(selectedAmenity.deposit_amount || 0)} refundable deposit.
              </p>
            </div>
          )}
          <ModalFooter>
            <Button variant="outline" onClick={() => { setShowReservationModal(false); setSelectedAmenity(null); }}>Cancel</Button>
            <Button>Create Reservation</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Add Amenity Modal */}
      <Modal 
        isOpen={showAmenityModal} 
        onClose={() => setShowAmenityModal(false)}
        title="Add Amenity"
      >
        <div className="space-y-4">
          <Input label="Amenity Name *" placeholder="e.g., Clubhouse" />
          <Select
            label="Type *"
            options={[
              { value: 'clubhouse', label: '🏛️ Clubhouse' },
              { value: 'pool', label: '🏊 Pool' },
              { value: 'gym', label: '🏋️ Gym' },
              { value: 'bbq', label: '🍖 BBQ Area' },
              { value: 'court', label: '🎾 Court' },
              { value: 'room', label: '🚪 Room' },
              { value: 'parking', label: '🅿️ Parking' },
              { value: 'other', label: '📍 Other' },
            ]}
          />
          <Select
            label="Property *"
            options={[
              { value: '', label: 'Select property...' },
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <Input label="Capacity" type="number" placeholder="Max number of people" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Available From" type="time" defaultValue="08:00" />
            <Input label="Available Until" type="time" defaultValue="22:00" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Min Hours" type="number" defaultValue="1" />
            <Input label="Max Hours" type="number" defaultValue="4" />
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">Requires deposit</span>
            </label>
            <Input type="number" placeholder="Deposit $" className="w-32" />
          </div>
          <Input label="Hourly Rate (optional)" type="number" placeholder="$0 for free" />
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowAmenityModal(false)}>Cancel</Button>
            <Button>Add Amenity</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default AmenityReservationsPage;
