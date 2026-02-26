// Lead Detail Page
// src/features/leads/LeadDetailPage.tsx

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { leadsApi } from '../../api/endpoints';
import { formatCurrency, formatDate, formatDateTime, formatRelativeTime, formatPhone, getStatusColor, formatStatus, getInitials } from '../../lib/utils';
import type { Lead } from '../../types';

const stageOptions = [
  { value: 'new', label: 'New', color: 'blue' },
  { value: 'contacted', label: 'Contacted', color: 'purple' },
  { value: 'toured', label: 'Toured', color: 'yellow' },
  { value: 'applied', label: 'Applied', color: 'orange' },
  { value: 'approved', label: 'Approved', color: 'green' },
  { value: 'leased', label: 'Leased', color: 'green' },
  { value: 'lost', label: 'Lost', color: 'gray' },
];

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showEditModal, setShowEditModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);

  useEffect(() => {
    if (id) loadLead();
  }, [id]);

  const loadLead = async () => {
    try {
      setLoading(true);
      const data = await leadsApi.getById(id!);
      setLead(data);
    } catch (error) {
      console.error('Failed to load lead:', error);
      // Demo data
      setLead({
        id: id!,
        first_name: 'Sarah',
        last_name: 'Johnson',
        email: 'sarah.johnson@email.com',
        phone: '4155551234',
        source: 'zillow',
        stage: 'toured',
        lead_score: 78,
        desired_move_in: '2026-02-01',
        desired_bedrooms: 2,
        budget_min: 2500,
        budget_max: 3200,
        property_id: '1',
        property_name: 'Sunset Apartments',
        unit_id: null,
        preferred_unit_types: ['2BR/2BA', '2BR/1BA'],
        notes: 'Very interested in units with a view. Works from home so needs a quiet unit.',
        assigned_to: '2',
        assigned_to_name: 'Lisa Agent',
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        last_contact_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        activities: [
          { id: '1', type: 'tour', description: 'Toured units 203 and 205', created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), user_name: 'Lisa Agent' },
          { id: '2', type: 'email', description: 'Sent availability and pricing', created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), user_name: 'Lisa Agent' },
          { id: '3', type: 'call', description: 'Initial phone call - discussed requirements', created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), user_name: 'Lisa Agent' },
          { id: '4', type: 'created', description: 'Lead created from Zillow inquiry', created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), user_name: 'System' },
        ],
      } as any);
    } finally {
      setLoading(false);
    }
  };

  const updateStage = async (newStage: string) => {
    try {
      await leadsApi.updateStage(id!, newStage);
      setLead(prev => prev ? { ...prev, stage: newStage as any } : null);
    } catch (error) {
      console.error('Failed to update stage:', error);
    }
  };

  if (loading || !lead) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const scoreColor = lead.lead_score >= 70 ? 'text-green-600' : lead.lead_score >= 40 ? 'text-yellow-600' : 'text-red-600';

  return (
    <div>
      <PageHeader
        title={`${lead.first_name} ${lead.last_name}`}
        description={lead.email || 'No email on file'}
        breadcrumbs={[
          { label: 'Leads', href: '/leads' },
          { label: `${lead.first_name} ${lead.last_name}` },
        ]}
        actions={
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => setShowActivityModal(true)}>
              Log Activity
            </Button>
            <Button variant="outline" onClick={() => setShowScheduleModal(true)}>
              Schedule Tour
            </Button>
            {lead.stage === 'approved' && (
              <Button onClick={() => setShowConvertModal(true)}>
                Convert to Tenant
              </Button>
            )}
            {lead.stage !== 'approved' && lead.stage !== 'leased' && lead.stage !== 'lost' && (
              <Button onClick={() => navigate(`/leads/${id}/application`)}>
                Start Application
              </Button>
            )}
          </div>
        }
      />

      {/* Lead Header Card */}
      <Card className="mb-6">
        <div className="flex items-start gap-6">
          {/* Avatar */}
          <div className="w-16 h-16 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xl font-semibold">
            {getInitials(lead.first_name, lead.last_name)}
          </div>

          {/* Info */}
          <div className="flex-1 grid grid-cols-2 md:grid-cols-5 gap-6">
            <div>
              <p className="text-sm text-gray-500">Stage</p>
              <Select
                options={stageOptions.map(s => ({ value: s.value, label: s.label }))}
                value={lead.stage}
                onChange={(e) => updateStage(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <p className="text-sm text-gray-500">Lead Score</p>
              <p className={`text-2xl font-bold ${scoreColor}`}>
                {lead.lead_score}
                <span className="text-sm text-gray-400">/100</span>
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Budget</p>
              <p className="font-medium">
                {formatCurrency(lead.budget_min || 0)} - {formatCurrency(lead.budget_max || 0)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Desired Move-In</p>
              <p className="font-medium">{lead.desired_move_in ? formatDate(lead.desired_move_in) : 'Flexible'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Source</p>
              <Badge variant="info">{formatStatus(lead.source || 'direct')}</Badge>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => window.location.href = `mailto:${lead.email}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => window.location.href = `tel:${lead.phone}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </Button>
          </div>
        </div>
      </Card>

      {/* Stage Pipeline */}
      <Card className="mb-6">
        <div className="flex items-center justify-between">
          {stageOptions.slice(0, -1).map((stage, i) => {
            const stageOrder = stageOptions.map(s => s.value);
            const currentIndex = stageOrder.indexOf(lead.stage);
            const stageIndex = stageOrder.indexOf(stage.value);
            const isCompleted = stageIndex < currentIndex;
            const isCurrent = stage.value === lead.stage;

            return (
              <div key={stage.value} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-all ${
                      isCompleted ? 'bg-green-500 text-white' : 
                      isCurrent ? 'bg-blue-500 text-white ring-4 ring-blue-100' : 
                      'bg-gray-200 text-gray-500 hover:bg-gray-300'
                    }`}
                    onClick={() => updateStage(stage.value)}
                  >
                    {isCompleted ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <span className="text-xs">{i + 1}</span>
                    )}
                  </div>
                  <span className={`text-xs mt-1 ${isCurrent ? 'font-medium text-blue-600' : 'text-gray-500'}`}>
                    {stage.label}
                  </span>
                </div>
                {i < stageOptions.length - 2 && (
                  <div className={`h-0.5 w-full ${stageIndex < currentIndex ? 'bg-green-500' : 'bg-gray-200'}`} />
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        <TabList>
          <Tab value="overview">Overview</Tab>
          <Tab value="activity">Activity ({lead.activities?.length || 0})</Tab>
          <Tab value="matching">Matching Units</Tab>
          <Tab value="documents">Documents</Tab>
        </TabList>

        <TabPanel value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Contact Info */}
            <Card>
              <CardHeader title="Contact Information" action={<Button variant="ghost" size="sm" onClick={() => setShowEditModal(true)}>Edit</Button>} />
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <a href={`mailto:${lead.email}`} className="font-medium text-blue-600 hover:text-blue-700">
                    {lead.email}
                  </a>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <a href={`tel:${lead.phone}`} className="font-medium text-blue-600 hover:text-blue-700">
                    {formatPhone(lead.phone)}
                  </a>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Last Contact</p>
                  <p className="font-medium">{lead.last_contact_at ? formatRelativeTime(lead.last_contact_at) : 'Never'}</p>
                </div>
              </div>
            </Card>

            {/* Requirements */}
            <Card>
              <CardHeader title="Requirements" />
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Bedrooms</p>
                  <p className="font-medium">{lead.desired_bedrooms || 'Any'} bedroom(s)</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Budget Range</p>
                  <p className="font-medium">{formatCurrency(lead.budget_min || 0)} - {formatCurrency(lead.budget_max || 0)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Move-In Date</p>
                  <p className="font-medium">{lead.desired_move_in ? formatDate(lead.desired_move_in) : 'Flexible'}</p>
                </div>
                {lead.preferred_unit_types && lead.preferred_unit_types.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-500">Preferred Unit Types</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {lead.preferred_unit_types.map((type, i) => (
                        <Badge key={i} variant="gray">{type}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Assignment */}
            <Card>
              <CardHeader title="Assignment" />
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-medium">
                    {lead.assigned_to_name ? getInitials(lead.assigned_to_name.split(' ')[0], lead.assigned_to_name.split(' ')[1] || '') : '?'}
                  </div>
                  <div>
                    <p className="font-medium">{lead.assigned_to_name || 'Unassigned'}</p>
                    <p className="text-sm text-gray-500">Leasing Agent</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Property Interest</p>
                  {lead.property_id ? (
                    <Link to={`/properties/${lead.property_id}`} className="font-medium text-blue-600 hover:text-blue-700">
                      {lead.property_name}
                    </Link>
                  ) : (
                    <p className="font-medium">Not specified</p>
                  )}
                </div>
              </div>
            </Card>

            {/* Notes */}
            <Card className="lg:col-span-2">
              <CardHeader title="Notes" action={<Button variant="ghost" size="sm">Edit</Button>} />
              <p className="text-gray-600 whitespace-pre-wrap">{lead.notes || 'No notes'}</p>
            </Card>

            {/* Lead Score Breakdown */}
            <Card>
              <CardHeader title="Score Breakdown" />
              <div className="space-y-3">
                {[
                  { label: 'Budget Match', score: 25, max: 25 },
                  { label: 'Timeline', score: 20, max: 20 },
                  { label: 'Source Quality', score: 15, max: 15 },
                  { label: 'Engagement', score: 10, max: 20 },
                  { label: 'Stage Progress', score: 8, max: 10 },
                ].map((factor) => (
                  <div key={factor.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{factor.label}</span>
                      <span className="font-medium">{factor.score}/{factor.max}</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${(factor.score / factor.max) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabPanel>

        <TabPanel value="activity">
          <Card>
            <CardHeader 
              title="Activity Timeline" 
              action={<Button size="sm" onClick={() => setShowActivityModal(true)}>+ Log Activity</Button>}
            />
            <div className="space-y-6">
              {lead.activities && lead.activities.length > 0 ? (
                lead.activities.map((activity: any, i: number) => (
                  <div key={activity.id} className="flex gap-4">
                    <div className="relative">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        activity.type === 'tour' ? 'bg-purple-100 text-purple-600' :
                        activity.type === 'email' ? 'bg-blue-100 text-blue-600' :
                        activity.type === 'call' ? 'bg-green-100 text-green-600' :
                        activity.type === 'note' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {activity.type === 'tour' && '🏠'}
                        {activity.type === 'email' && '✉️'}
                        {activity.type === 'call' && '📞'}
                        {activity.type === 'note' && '📝'}
                        {activity.type === 'created' && '✨'}
                      </div>
                      {i < lead.activities.length - 1 && (
                        <div className="absolute top-10 left-1/2 w-0.5 h-6 bg-gray-200 -translate-x-1/2" />
                      )}
                    </div>
                    <div className="flex-1 pb-6">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-gray-900">{activity.description}</p>
                        <span className="text-sm text-gray-400">{formatRelativeTime(activity.created_at)}</span>
                      </div>
                      <p className="text-sm text-gray-500">by {activity.user_name}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">No activity recorded</p>
              )}
            </div>
          </Card>
        </TabPanel>

        <TabPanel value="matching">
          <Card>
            <CardHeader title="Matching Available Units" />
            <div className="space-y-4">
              {[
                { unit: '203', type: '2BR/2BA', sqft: 950, rent: 3100, available: 'Now', match: 95 },
                { unit: '205', type: '2BR/1BA', sqft: 850, rent: 2850, available: 'Now', match: 88 },
                { unit: '301', type: '2BR/2BA', sqft: 1000, rent: 3300, available: 'Feb 1', match: 72 },
              ].map((unit) => (
                <div key={unit.unit} className="flex items-center justify-between p-4 border rounded-lg hover:border-blue-300 cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center font-medium">
                      {unit.unit}
                    </div>
                    <div>
                      <p className="font-medium">Unit {unit.unit}</p>
                      <p className="text-sm text-gray-500">{unit.type} • {unit.sqft} sq ft</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(unit.rent)}/mo</p>
                      <p className="text-sm text-gray-500">Available {unit.available}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-bold ${unit.match >= 80 ? 'text-green-600' : 'text-yellow-600'}`}>
                        {unit.match}%
                      </p>
                      <p className="text-xs text-gray-500">match</p>
                    </div>
                    <Button size="sm" variant="outline">Schedule Tour</Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabPanel>

        <TabPanel value="documents">
          <Card>
            <CardHeader title="Documents" action={<Button size="sm">+ Upload</Button>} />
            <div className="text-center py-12 text-gray-500">
              <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p>No documents uploaded</p>
              <p className="text-sm mt-2">Upload application, ID, or proof of income</p>
            </div>
          </Card>
        </TabPanel>
      </Tabs>

      {/* Log Activity Modal */}
      <LogActivityModal
        leadId={lead.id}
        isOpen={showActivityModal}
        onClose={() => setShowActivityModal(false)}
        onSuccess={() => {
          setShowActivityModal(false);
          loadLead();
        }}
      />

      {/* Schedule Tour Modal */}
      <ScheduleTourModal
        lead={lead}
        isOpen={showScheduleModal}
        onClose={() => setShowScheduleModal(false)}
        onSuccess={() => {
          setShowScheduleModal(false);
          loadLead();
        }}
      />
    </div>
  );
}

// Log Activity Modal
function LogActivityModal({ leadId, isOpen, onClose, onSuccess }: {
  leadId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    type: 'call',
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await leadsApi.addActivity(leadId, formData);
      onSuccess();
      setFormData({ type: 'call', description: '' });
    } catch (error) {
      console.error('Failed to log activity:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Log Activity">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <Select
            label="Activity Type"
            options={[
              { value: 'call', label: 'Phone Call' },
              { value: 'email', label: 'Email' },
              { value: 'tour', label: 'Property Tour' },
              { value: 'note', label: 'Note' },
              { value: 'meeting', label: 'Meeting' },
            ]}
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="What happened?"
              required
            />
          </div>
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Log Activity</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

// Schedule Tour Modal
function ScheduleTourModal({ lead, isOpen, onClose, onSuccess }: {
  lead: Lead;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    units: [] as string[],
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await leadsApi.scheduleTour(lead.id, formData);
      onSuccess();
    } catch (error) {
      console.error('Failed to schedule tour:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Schedule Tour">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
            <Input
              label="Time"
              type="time"
              value={formData.time}
              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Units to Show</label>
            <div className="space-y-2">
              {['203', '205', '301'].map((unit) => (
                <label key={unit} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.units.includes(unit)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({ ...formData, units: [...formData.units, unit] });
                      } else {
                        setFormData({ ...formData, units: formData.units.filter(u => u !== unit) });
                      }
                    }}
                    className="rounded border-gray-300"
                  />
                  <span>Unit {unit}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Any special instructions..."
            />
          </div>
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Schedule Tour</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

export default LeadDetailPage;
