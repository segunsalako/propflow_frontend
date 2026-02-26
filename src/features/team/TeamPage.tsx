// Team Page
// src/features/team/TeamPage.tsx

import { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { Modal, ModalFooter } from '../../components/ui/Modal';
import { teamApi } from '../../api/endpoints';
import { getInitials, formatStatus, getStatusColor } from '../../lib/utils';
import type { User } from '../../types';

export function TeamPage() {
  const [members, setMembers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);

  useEffect(() => {
    loadTeam();
  }, []);

  const loadTeam = async () => {
    try {
      setLoading(true);
      const response = await teamApi.getAll();
      setMembers(response.data);
    } catch (error) {
      setMembers([
        { id: '1', first_name: 'Alex', last_name: 'Thompson', email: 'alex@propflow.io', role: 'owner', status: 'active', properties: [{ name: 'All Properties' }], pending_tasks: 5 },
        { id: '2', first_name: 'Jessica', last_name: 'Martinez', email: 'jessica@propflow.io', role: 'property_manager', status: 'active', properties: [{ name: 'Sunset Apartments' }, { name: 'Oak Valley' }], pending_tasks: 12 },
        { id: '3', first_name: 'Tom', last_name: 'Smith', email: 'tom@propflow.io', role: 'maintenance_tech', status: 'active', properties: [{ name: 'All Properties' }], pending_tasks: 8 },
        { id: '4', first_name: 'Sarah', last_name: 'Wilson', email: 'sarah@propflow.io', role: 'leasing_agent', status: 'active', properties: [{ name: 'Downtown Lofts' }], pending_tasks: 3 },
        { id: '5', first_name: 'Mike', last_name: 'Johnson', email: 'mike@propflow.io', role: 'maintenance_tech', status: 'active', properties: [{ name: 'All Properties' }], pending_tasks: 6 },
      ] as any);
    } finally {
      setLoading(false);
    }
  };

  const roleColors: Record<string, string> = {
    owner: 'bg-purple-100 text-purple-800',
    admin: 'bg-blue-100 text-blue-800',
    property_manager: 'bg-green-100 text-green-800',
    leasing_agent: 'bg-yellow-100 text-yellow-800',
    maintenance_tech: 'bg-orange-100 text-orange-800',
    accounting: 'bg-pink-100 text-pink-800',
    viewer: 'bg-gray-100 text-gray-800',
  };

  return (
    <div>
      <PageHeader
        title="Team"
        description="Manage your property management team"
        actions={
          <Button onClick={() => setShowInviteModal(true)}>
            + Invite Member
          </Button>
        }
      />

      <Card padding="none">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {members.map(member => (
              <div key={member.id} className="flex items-center justify-between p-6 hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center text-lg font-medium">
                    {getInitials(member.first_name, member.last_name)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{member.first_name} {member.last_name}</p>
                    <p className="text-sm text-gray-500">{member.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Properties</p>
                    <p className="text-sm text-gray-900">
                      {(member as any).properties?.map((p: any) => p.name).join(', ') || 'None assigned'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Pending Tasks</p>
                    <p className="text-sm font-medium text-gray-900">{(member as any).pending_tasks || 0}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${roleColors[member.role] || roleColors.viewer}`}>
                    {formatStatus(member.role)}
                  </span>
                  <Badge variant={member.status === 'active' ? 'success' : 'gray'}>
                    {member.status}
                  </Badge>
                  <button className="text-gray-400 hover:text-gray-600">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <InviteModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        onSuccess={() => {
          setShowInviteModal(false);
          loadTeam();
        }}
      />
    </div>
  );
}

function InviteModal({ isOpen, onClose, onSuccess }: { isOpen: boolean; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    role: 'viewer',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await teamApi.invite(formData);
      onSuccess();
    } catch (error) {
      console.error('Failed to invite member:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Invite Team Member">
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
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
          </div>
          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
          <Select
            label="Role"
            options={[
              { value: 'admin', label: 'Admin' },
              { value: 'property_manager', label: 'Property Manager' },
              { value: 'leasing_agent', label: 'Leasing Agent' },
              { value: 'maintenance_tech', label: 'Maintenance Technician' },
              { value: 'accounting', label: 'Accounting' },
              { value: 'viewer', label: 'Viewer' },
            ]}
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
          />
        </div>
        <ModalFooter>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Send Invite</Button>
        </ModalFooter>
      </form>
    </Modal>
  );
}

export default TeamPage;
