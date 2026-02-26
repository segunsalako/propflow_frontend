// Resident Events & Community
// src/features/community/CommunityEventsPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { Avatar } from '../../components/ui/Avatar';
import { formatDate, formatRelativeTime } from '../../lib/utils';

interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  type: 'social' | 'meeting' | 'maintenance' | 'class' | 'holiday' | 'other';
  property_id: string;
  property_name: string;
  location: string;
  start_date: string;
  end_date: string;
  all_day: boolean;
  max_attendees?: number;
  current_rsvp: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  created_by: string;
  image_url?: string;
  rsvp_required: boolean;
}

interface CommunityAnnouncement {
  id: string;
  title: string;
  content: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  property_id?: string;
  property_name?: string;
  created_at: string;
  created_by: string;
  expires_at?: string;
  read_count: number;
  pinned: boolean;
}

interface CommunityPoll {
  id: string;
  question: string;
  options: Array<{ id: string; text: string; votes: number }>;
  property_id: string;
  property_name: string;
  created_at: string;
  expires_at: string;
  total_votes: number;
  status: 'active' | 'closed';
}

export function CommunityEventsPage() {
  const [activeTab, setActiveTab] = useState('events');
  const [events, setEvents] = useState<CommunityEvent[]>([]);
  const [announcements, setAnnouncements] = useState<CommunityAnnouncement[]>([]);
  const [polls, setPolls] = useState<CommunityPoll[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showPollModal, setShowPollModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setEvents([
        {
          id: '1',
          title: 'Monthly Resident Mixer',
          description: 'Join us for appetizers, drinks, and meet your neighbors! Great opportunity to connect with the community.',
          type: 'social',
          property_id: '1',
          property_name: 'Sunset Apartments',
          location: 'Clubhouse',
          start_date: '2026-01-25T18:00:00',
          end_date: '2026-01-25T21:00:00',
          all_day: false,
          max_attendees: 50,
          current_rsvp: 23,
          status: 'upcoming',
          created_by: 'Jane Admin',
          rsvp_required: true,
        },
        {
          id: '2',
          title: 'Yoga in the Park',
          description: 'Free yoga session for all residents. Bring your own mat. Beginner friendly!',
          type: 'class',
          property_id: '1',
          property_name: 'Sunset Apartments',
          location: 'Courtyard Garden',
          start_date: '2026-01-18T09:00:00',
          end_date: '2026-01-18T10:00:00',
          all_day: false,
          max_attendees: 20,
          current_rsvp: 15,
          status: 'upcoming',
          created_by: 'Jane Admin',
          rsvp_required: true,
        },
        {
          id: '3',
          title: 'Water Shut-Off Notice',
          description: 'Scheduled maintenance will require water shut-off for Building A from 9am-12pm.',
          type: 'maintenance',
          property_id: '1',
          property_name: 'Sunset Apartments',
          location: 'Building A',
          start_date: '2026-01-20T09:00:00',
          end_date: '2026-01-20T12:00:00',
          all_day: false,
          current_rsvp: 0,
          status: 'upcoming',
          created_by: 'Maintenance',
          rsvp_required: false,
        },
        {
          id: '4',
          title: 'Community HOA Meeting',
          description: 'Quarterly HOA meeting to discuss community updates, budgets, and upcoming projects.',
          type: 'meeting',
          property_id: '2',
          property_name: 'Parkview Residences',
          location: 'Community Room',
          start_date: '2026-01-28T19:00:00',
          end_date: '2026-01-28T21:00:00',
          all_day: false,
          current_rsvp: 8,
          status: 'upcoming',
          created_by: 'HOA Board',
          rsvp_required: false,
        },
        {
          id: '5',
          title: 'Holiday Decorating Contest',
          description: 'Decorate your balcony or patio for a chance to win prizes! Winners announced February 1st.',
          type: 'holiday',
          property_id: '1',
          property_name: 'Sunset Apartments',
          location: 'Property-wide',
          start_date: '2026-01-15T00:00:00',
          end_date: '2026-02-01T00:00:00',
          all_day: true,
          current_rsvp: 12,
          status: 'ongoing',
          created_by: 'Jane Admin',
          rsvp_required: true,
        },
      ]);

      setAnnouncements([
        {
          id: '1',
          title: 'Package Locker System Update',
          content: 'Our new Amazon Hub package lockers are now installed and operational in the main lobby. Please update your delivery preferences to use the locker system for secure package delivery.',
          priority: 'high',
          property_id: '1',
          property_name: 'Sunset Apartments',
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          created_by: 'Jane Admin',
          read_count: 156,
          pinned: true,
        },
        {
          id: '2',
          title: 'Pool Hours Extended',
          content: 'Good news! Starting this month, pool hours have been extended to 10pm on weekends. Please remember to follow all pool rules.',
          priority: 'normal',
          property_id: '1',
          property_name: 'Sunset Apartments',
          created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          created_by: 'Jane Admin',
          read_count: 89,
          pinned: false,
        },
        {
          id: '3',
          title: 'Parking Lot Restriping',
          content: 'The parking lot will be restriped next Tuesday. Please move your vehicles by 6am or they may be towed at owner\'s expense.',
          priority: 'urgent',
          property_id: '2',
          property_name: 'Parkview Residences',
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          created_by: 'Property Manager',
          read_count: 45,
          pinned: true,
        },
      ]);

      setPolls([
        {
          id: '1',
          question: 'Which amenity would you like to see improved first?',
          options: [
            { id: '1', text: 'Fitness Center', votes: 34 },
            { id: '2', text: 'Pool Area', votes: 28 },
            { id: '3', text: 'Clubhouse', votes: 15 },
            { id: '4', text: 'Dog Park', votes: 23 },
          ],
          property_id: '1',
          property_name: 'Sunset Apartments',
          created_at: '2026-01-01',
          expires_at: '2026-01-31',
          total_votes: 100,
          status: 'active',
        },
        {
          id: '2',
          question: 'Preferred time for community events?',
          options: [
            { id: '1', text: 'Weekday evenings (6-8pm)', votes: 45 },
            { id: '2', text: 'Saturday mornings', votes: 22 },
            { id: '3', text: 'Saturday evenings', votes: 38 },
            { id: '4', text: 'Sunday afternoons', votes: 15 },
          ],
          property_id: '1',
          property_name: 'Sunset Apartments',
          created_at: '2025-12-15',
          expires_at: '2025-12-31',
          total_votes: 120,
          status: 'closed',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getEventTypeIcon = (type: CommunityEvent['type']) => {
    const icons: Record<string, string> = {
      social: '🎉',
      meeting: '👥',
      maintenance: '🔧',
      class: '📚',
      holiday: '🎄',
      other: '📌',
    };
    return icons[type];
  };

  const getPriorityBadge = (priority: CommunityAnnouncement['priority']) => {
    const config: Record<string, { variant: 'success' | 'warning' | 'info' | 'gray' | 'danger'; label: string }> = {
      low: { variant: 'gray', label: 'Low' },
      normal: { variant: 'info', label: 'Normal' },
      high: { variant: 'warning', label: 'Important' },
      urgent: { variant: 'danger', label: 'Urgent' },
    };
    return config[priority];
  };

  const upcomingEvents = events.filter(e => e.status === 'upcoming');
  const activePolls = polls.filter(p => p.status === 'active');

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
        title="Community"
        description="Events, announcements, and resident engagement"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowAnnouncementModal(true)}>
              📢 Post Announcement
            </Button>
            <Button onClick={() => setShowEventModal(true)}>
              + Create Event
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="text-center">
          <p className="text-sm text-gray-500">Upcoming Events</p>
          <p className="text-2xl font-bold">{upcomingEvents.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Announcements</p>
          <p className="text-2xl font-bold">{announcements.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Active Polls</p>
          <p className="text-2xl font-bold text-blue-600">{activePolls.length}</p>
        </Card>
        <Card className="text-center">
          <p className="text-sm text-gray-500">Total RSVPs This Month</p>
          <p className="text-2xl font-bold text-green-600">{events.reduce((sum, e) => sum + e.current_rsvp, 0)}</p>
        </Card>
      </div>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="events">Events</Tab>
          <Tab value="announcements">Announcements</Tab>
          <Tab value="polls">Polls</Tab>
          <Tab value="calendar">Calendar</Tab>
        </TabList>

        {/* Events Tab */}
        <TabPanel value="events">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.map((event) => (
              <Card key={event.id} className="overflow-hidden">
                {event.image_url && (
                  <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-500" />
                )}
                <div className={event.image_url ? '' : 'pt-4'}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{getEventTypeIcon(event.type)}</span>
                      <Badge variant={
                        event.status === 'upcoming' ? 'info' :
                        event.status === 'ongoing' ? 'success' :
                        event.status === 'cancelled' ? 'danger' : 'gray'
                      } size="sm">
                        {event.status}
                      </Badge>
                    </div>
                    {event.rsvp_required && event.max_attendees && (
                      <span className="text-xs text-gray-500">
                        {event.current_rsvp}/{event.max_attendees} spots
                      </span>
                    )}
                  </div>
                  
                  <h4 className="font-semibold text-lg mb-1">{event.title}</h4>
                  <p className="text-sm text-gray-500 mb-3 line-clamp-2">{event.description}</p>
                  
                  <div className="space-y-1 text-sm text-gray-600 mb-4">
                    <div className="flex items-center gap-2">
                      <span>📍</span>
                      <span>{event.location} - {event.property_name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>📅</span>
                      <span>
                        {event.all_day 
                          ? `${formatDate(event.start_date)} - ${formatDate(event.end_date)}`
                          : formatDate(event.start_date)
                        }
                      </span>
                    </div>
                    {!event.all_day && (
                      <div className="flex items-center gap-2">
                        <span>🕐</span>
                        <span>
                          {new Date(event.start_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                          {new Date(event.end_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {event.rsvp_required && event.status === 'upcoming' && (
                      <Button variant="outline" size="sm" className="flex-1">RSVP</Button>
                    )}
                    <Button variant="ghost" size="sm" className="flex-1">Details</Button>
                  </div>
                </div>
              </Card>
            ))}

            {/* Create Event Card */}
            <Card 
              className="border-dashed flex items-center justify-center min-h-[300px] cursor-pointer hover:border-blue-300"
              onClick={() => setShowEventModal(true)}
            >
              <div className="text-center text-gray-400">
                <p className="text-4xl mb-2">+</p>
                <p className="font-medium">Create Event</p>
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Announcements Tab */}
        <TabPanel value="announcements">
          <div className="space-y-4">
            {announcements.map((announcement) => {
              const priorityConfig = getPriorityBadge(announcement.priority);
              return (
                <Card key={announcement.id} className={announcement.pinned ? 'border-blue-300 bg-blue-50' : ''}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {announcement.pinned && <span className="text-blue-600">📌</span>}
                      <Badge variant={priorityConfig.variant}>{priorityConfig.label}</Badge>
                      {announcement.property_name && (
                        <span className="text-sm text-gray-500">{announcement.property_name}</span>
                      )}
                    </div>
                    <span className="text-sm text-gray-400">{formatRelativeTime(announcement.created_at)}</span>
                  </div>
                  <h4 className="font-semibold text-lg mb-2">{announcement.title}</h4>
                  <p className="text-gray-600 mb-3">{announcement.content}</p>
                  <div className="flex items-center justify-between text-sm text-gray-400">
                    <span>Posted by {announcement.created_by}</span>
                    <span>{announcement.read_count} views</span>
                  </div>
                </Card>
              );
            })}
          </div>
        </TabPanel>

        {/* Polls Tab */}
        <TabPanel value="polls">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {polls.map((poll) => {
              const maxVotes = Math.max(...poll.options.map(o => o.votes));
              return (
                <Card key={poll.id}>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-lg">{poll.question}</h4>
                      <p className="text-sm text-gray-500">{poll.property_name}</p>
                    </div>
                    <Badge variant={poll.status === 'active' ? 'success' : 'gray'}>
                      {poll.status === 'active' ? 'Active' : 'Closed'}
                    </Badge>
                  </div>
                  
                  <div className="space-y-3 mb-4">
                    {poll.options.map((option) => {
                      const percentage = poll.total_votes > 0 ? (option.votes / poll.total_votes) * 100 : 0;
                      return (
                        <div key={option.id}>
                          <div className="flex justify-between text-sm mb-1">
                            <span>{option.text}</span>
                            <span className="text-gray-500">{option.votes} votes ({percentage.toFixed(0)}%)</span>
                          </div>
                          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${option.votes === maxVotes ? 'bg-blue-600' : 'bg-blue-300'}`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{poll.total_votes} total votes</span>
                    <span>
                      {poll.status === 'active' 
                        ? `Ends ${formatDate(poll.expires_at)}`
                        : `Ended ${formatDate(poll.expires_at)}`
                      }
                    </span>
                  </div>

                  {poll.status === 'active' && (
                    <Button variant="outline" className="w-full mt-4">Vote</Button>
                  )}
                </Card>
              );
            })}

            {/* Create Poll Card */}
            <Card 
              className="border-dashed flex items-center justify-center min-h-[250px] cursor-pointer hover:border-blue-300"
              onClick={() => setShowPollModal(true)}
            >
              <div className="text-center text-gray-400">
                <p className="text-4xl mb-2">📊</p>
                <p className="font-medium">Create Poll</p>
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Calendar Tab */}
        <TabPanel value="calendar">
          <Card>
            <CardHeader title="Community Calendar" />
            <div className="h-96 bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <p className="text-4xl mb-2">📅</p>
                <p className="text-gray-500">Calendar view of all community events</p>
              </div>
            </div>
          </Card>
        </TabPanel>
      </Tabs>

      {/* Create Event Modal */}
      <Modal 
        isOpen={showEventModal} 
        onClose={() => setShowEventModal(false)}
        title="Create Community Event"
        size="lg"
      >
        <div className="space-y-4">
          <Input label="Event Title *" placeholder="e.g., Monthly Resident Mixer" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea className="w-full p-2 border rounded-lg" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Event Type *"
              options={[
                { value: 'social', label: '🎉 Social' },
                { value: 'meeting', label: '👥 Meeting' },
                { value: 'class', label: '📚 Class' },
                { value: 'maintenance', label: '🔧 Maintenance' },
                { value: 'holiday', label: '🎄 Holiday' },
                { value: 'other', label: '📌 Other' },
              ]}
            />
            <Select
              label="Property *"
              options={[
                { value: '1', label: 'Sunset Apartments' },
                { value: '2', label: 'Parkview Residences' },
                { value: '3', label: 'Downtown Lofts' },
              ]}
            />
          </div>
          <Input label="Location *" placeholder="e.g., Clubhouse, Pool Area" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date/Time *" type="datetime-local" />
            <Input label="End Date/Time *" type="datetime-local" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span className="text-sm">RSVP Required</span>
              </label>
            </div>
            <Input label="Max Attendees" type="number" placeholder="Unlimited" />
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowEventModal(false)}>Cancel</Button>
            <Button>Create Event</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Create Announcement Modal */}
      <Modal 
        isOpen={showAnnouncementModal} 
        onClose={() => setShowAnnouncementModal(false)}
        title="Post Announcement"
      >
        <div className="space-y-4">
          <Input label="Title *" placeholder="Announcement title" />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
            <textarea className="w-full p-2 border rounded-lg" rows={4} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Priority"
              options={[
                { value: 'low', label: 'Low' },
                { value: 'normal', label: 'Normal' },
                { value: 'high', label: 'Important' },
                { value: 'urgent', label: 'Urgent' },
              ]}
            />
            <Select
              label="Property"
              options={[
                { value: '', label: 'All Properties' },
                { value: '1', label: 'Sunset Apartments' },
                { value: '2', label: 'Parkview Residences' },
              ]}
            />
          </div>
          <div>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="rounded" />
              <span className="text-sm">Pin this announcement</span>
            </label>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowAnnouncementModal(false)}>Cancel</Button>
            <Button>Post Announcement</Button>
          </ModalFooter>
        </div>
      </Modal>

      {/* Create Poll Modal */}
      <Modal 
        isOpen={showPollModal} 
        onClose={() => setShowPollModal(false)}
        title="Create Poll"
      >
        <div className="space-y-4">
          <Input label="Question *" placeholder="What would you like to ask residents?" />
          <Select
            label="Property *"
            options={[
              { value: '1', label: 'Sunset Apartments' },
              { value: '2', label: 'Parkview Residences' },
            ]}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <Input key={i} placeholder={`Option ${i}`} />
              ))}
              <Button variant="ghost" size="sm">+ Add Option</Button>
            </div>
          </div>
          <Input label="End Date" type="date" />
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowPollModal(false)}>Cancel</Button>
            <Button>Create Poll</Button>
          </ModalFooter>
        </div>
      </Modal>
    </div>
  );
}

export default CommunityEventsPage;
