// Leads Page with Pipeline View
// src/features/leads/LeadsPage.tsx

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/layout/Layout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { leadsApi } from '../../api/endpoints';
import { formatRelativeTime, getStatusColor, formatStatus, cn } from '../../lib/utils';
import type { Lead } from '../../types';

const STAGES = [
  { key: 'new', label: 'New', color: 'bg-blue-500' },
  { key: 'contacted', label: 'Contacted', color: 'bg-indigo-500' },
  { key: 'qualified', label: 'Qualified', color: 'bg-purple-500' },
  { key: 'tour_scheduled', label: 'Tour Scheduled', color: 'bg-yellow-500' },
  { key: 'toured', label: 'Toured', color: 'bg-orange-500' },
  { key: 'applied', label: 'Applied', color: 'bg-green-500' },
];

export function LeadsPage() {
  const navigate = useNavigate();
  const [pipeline, setPipeline] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'pipeline' | 'list'>('pipeline');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  useEffect(() => {
    loadPipeline();
  }, []);

  const loadPipeline = async () => {
    try {
      setLoading(true);
      const data = await leadsApi.getPipeline();
      setPipeline(data);
    } catch (error) {
      console.error('Failed to load pipeline:', error);
      // Demo data
      setPipeline([
        { stage: 'new', count: 8, leads: [
          { id: '1', first_name: 'Emily', last_name: 'Chen', email: 'emily@email.com', source: 'zillow', property_name: 'Sunset Apartments', score: 75, created_at: new Date().toISOString() },
          { id: '2', first_name: 'David', last_name: 'Kim', email: 'david@email.com', source: 'website', property_name: 'Oak Valley', score: 82, created_at: new Date(Date.now() - 86400000).toISOString() },
        ]},
        { stage: 'contacted', count: 5, leads: [
          { id: '3', first_name: 'Robert', last_name: 'Wilson', email: 'robert@email.com', source: 'referral', property_name: 'Downtown Lofts', score: 88, created_at: new Date(Date.now() - 172800000).toISOString() },
        ]},
        { stage: 'qualified', count: 3, leads: [
          { id: '4', first_name: 'Lisa', last_name: 'Park', email: 'lisa@email.com', source: 'apartments_com', property_name: 'Sunset Apartments', score: 91, created_at: new Date(Date.now() - 259200000).toISOString() },
        ]},
        { stage: 'tour_scheduled', count: 4, leads: [
          { id: '5', first_name: 'James', last_name: 'Brown', email: 'james@email.com', source: 'google', property_name: 'Oak Valley', score: 85, tour_scheduled_at: new Date(Date.now() + 86400000).toISOString(), created_at: new Date(Date.now() - 345600000).toISOString() },
        ]},
        { stage: 'toured', count: 2, leads: [
          { id: '6', first_name: 'Maria', last_name: 'Garcia', email: 'maria@email.com', source: 'walk_in', property_name: 'Downtown Lofts', score: 94, created_at: new Date(Date.now() - 432000000).toISOString() },
        ]},
        { stage: 'applied', count: 2, leads: [] },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleStageDrop = async (leadId: string, newStage: string) => {
    try {
      await leadsApi.updateStage(leadId, newStage);
      loadPipeline();
    } catch (error) {
      console.error('Failed to update stage:', error);
    }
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
        title="Leads"
        description="Track and manage prospective tenants"
        actions={
          <div className="flex items-center gap-3">
            <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setView('pipeline')}
                className={cn(
                  'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                  view === 'pipeline' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-600'
                )}
              >
                Pipeline
              </button>
              <button
                onClick={() => setView('list')}
                className={cn(
                  'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                  view === 'list' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-600'
                )}
              >
                List
              </button>
            </div>
            <Button onClick={() => setShowAddModal(true)}>
              + Add Lead
            </Button>
          </div>
        }
      />

      {/* Pipeline View */}
      {view === 'pipeline' && (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map((stage) => {
            const stageData = pipeline.find(p => p.stage === stage.key) || { leads: [], count: 0 };
            return (
              <div key={stage.key} className="flex-shrink-0 w-72">
                {/* Stage Header */}
                <div className="flex items-center gap-2 mb-3">
                  <div className={cn('w-3 h-3 rounded-full', stage.color)} />
                  <h3 className="font-medium text-gray-900">{stage.label}</h3>
                  <span className="text-sm text-gray-500">({stageData.count})</span>
                </div>

                {/* Stage Column */}
                <div className="bg-gray-50 rounded-lg p-2 min-h-[500px]">
                  <div className="space-y-2">
                    {stageData.leads.map((lead: any) => (
                      <LeadCard
                        key={lead.id}
                        lead={lead}
                        onClick={() => setSelectedLead(lead)}
                      />
                    ))}
                    {stageData.leads.length === 0 && (
                      <div className="text-center py-8 text-gray-400 text-sm">
                        No leads
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List View */}
      {view === 'list' && (
        <Card>
          <div className="divide-y divide-gray-200">
            {pipeline.flatMap(stage => stage.leads).map((lead: any) => (
              <div
                key={lead.id}
                className="flex items-center justify-between py-4 px-4 hover:bg-gray-50 cursor-pointer"
                onClick={() => navigate(`/leads/${lead.id}`)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-medium">
                    {lead.first_name[0]}{lead.last_name[0]}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{lead.first_name} {lead.last_name}</p>
                    <p className="text-sm text-gray-500">{lead.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm text-gray-900">{lead.property_name}</p>
                    <p className="text-xs text-gray-500">via {lead.source}</p>
                  </div>
                  <Badge variant={getStatusColor(lead.stage || 'new')}>
                    {formatStatus(lead.stage || 'new')}
                  </Badge>
                  <div className="text-sm font-medium text-gray-900">{lead.score}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Add Lead Modal */}
      <AddLeadModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => {
          setShowAddModal(false);
          loadPipeline();
        }}
      />

      {/* Lead Detail Modal */}
      {selectedLead && (
        <LeadDetailModal
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
          onUpdate={() => {
            setSelectedLead(null);
            loadPipeline();
          }}
        />
      )}
    </div>
  );
}

// Lead Card Component
function LeadCard({ lead, onClick }: { lead: any; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg border border-gray-200 p-3 cursor-pointer hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-medium text-gray-900">{lead.first_name} {lead.last_name}</p>
          <p className="text-xs text-gray-500">{lead.email}</p>
        </div>
        <div className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs font-medium">
          {lead.score}
        </div>
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-500">{lead.property_name}</span>
        <span className="text-gray-400">{formatRelativeTime(lead.created_at)}</span>
      </div>
      {lead.tour_scheduled_at && (
        <div className="mt-2 flex items-center gap-1 text-xs text-yellow-600">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Tour: {new Date(lead.tour_scheduled_at).toLocaleDateString()}
        </div>
      )}
    </div>
  );
}

// Add Lead Modal
function AddLeadModal({ isOpen, onClose, onSuccess }: { isOpen: boolean; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    source: 'website',
    interested_property_id: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await leadsApi.create(formData);
      onSuccess();
    } catch (error) {
      console.error('Failed to create lead:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Lead">
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="First Name"
            value={formData.first_name}
            onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
            required
          />
          <Input
            label="Last Name"
            value={formData.last_name}
            onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
            required
          />
          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          <Input
            label="Phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <Select
            label="Source"
            options={[
              { value: 'website', label: 'Website' },
              { value: 'zillow', label: 'Zillow' },
              { value: 'apartments_com', label: 'Apartments.com' },
              { value: 'referral', label: 'Referral' },
              { value: 'walk_in', label: 'Walk-in' },
              { value: 'phone', label: 'Phone' },
              { value: 'other', label: 'Other' },
            ]}
            value={formData.source}
            onChange={(e) => setFormData({ ...formData, source: e.target.value })}
          />
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Add Lead</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

// Lead Detail Modal
function LeadDetailModal({ lead, onClose, onUpdate }: { lead: any; onClose: () => void; onUpdate: () => void }) {
  return (
    <Modal isOpen={true} onClose={onClose} title="Lead Details" size="lg">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xl font-medium">
            {lead.first_name[0]}{lead.last_name[0]}
          </div>
          <div>
            <h3 className="text-xl font-semibold">{lead.first_name} {lead.last_name}</h3>
            <p className="text-gray-500">{lead.email}</p>
          </div>
          <div className="ml-auto">
            <div className="text-3xl font-bold text-blue-600">{lead.score}</div>
            <div className="text-xs text-gray-500 text-center">Score</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div>
            <p className="text-sm text-gray-500">Property Interest</p>
            <p className="font-medium">{lead.property_name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Source</p>
            <p className="font-medium capitalize">{lead.source}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Created</p>
            <p className="font-medium">{formatRelativeTime(lead.created_at)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Stage</p>
            <Badge variant={getStatusColor(lead.stage || 'new')}>
              {formatStatus(lead.stage || 'new')}
            </Badge>
          </div>
        </div>
      </div>
      <ModalFooter>
        <Button variant="outline" onClick={onClose}>Close</Button>
        <Button>Schedule Tour</Button>
      </ModalFooter>
    </Modal>
  );
}
