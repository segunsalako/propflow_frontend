// Team Management Component
// src/features/settings/TeamManagement.tsx

import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Mail,
  Shield,
  MoreVertical,
  Search,
  Check,
  X,
  Loader2,
  Clock,
  AlertCircle,
  Building,
  ChevronDown
} from 'lucide-react';
import { format } from 'date-fns';
import { settingsApi, TeamMember, Role } from '../../api/settingsApi';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import { Avatar } from '../../components/common/Avatar';

export const TeamManagement: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string>('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [membersData, rolesData] = await Promise.all([
        settingsApi.getTeamMembers(),
        settingsApi.getRoles()
      ]);
      setMembers(membersData);
      setRoles(rolesData);
    } catch (error) {
      showToast('Failed to load team data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (id: string) => {
    if (!confirm('Are you sure you want to remove this team member?')) return;
    
    try {
      await settingsApi.removeTeamMember(id);
      setMembers(prev => prev.filter(m => m.id !== id));
      showToast('Team member removed', 'success');
    } catch (error) {
      showToast('Failed to remove team member', 'error');
    }
  };

  const handleResendInvite = async (id: string) => {
    try {
      await settingsApi.resendInvite(id);
      showToast('Invitation resent', 'success');
    } catch (error) {
      showToast('Failed to resend invitation', 'error');
    }
  };

  const handleToggleStatus = async (member: TeamMember) => {
    const newStatus = member.status === 'active' ? 'disabled' : 'active';
    try {
      await settingsApi.updateTeamMember(member.id, { status: newStatus });
      setMembers(prev => prev.map(m => 
        m.id === member.id ? { ...m, status: newStatus } : m
      ));
      showToast(`Team member ${newStatus === 'active' ? 'enabled' : 'disabled'}`, 'success');
    } catch (error) {
      showToast('Failed to update team member', 'error');
    }
  };

  // Filter members
  const filteredMembers = members.filter(member => {
    const matchesSearch = !searchQuery || 
      `${member.first_name} ${member.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = !filterRole || member.role === filterRole;
    
    return matchesSearch && matchesRole;
  });

  const statusBadgeClasses: Record<string, string> = {
    active: 'bg-emerald-100 text-emerald-700',
    pending: 'bg-amber-100 text-amber-700',
    disabled: 'bg-gray-100 text-gray-700'
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Team Members</h2>
          <p className="text-gray-500 mt-1">
            {members.length} member{members.length !== 1 ? 's' : ''} in your organization
          </p>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
        >
          <UserPlus size={18} />
          Invite Member
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
        >
          <option value="">All Roles</option>
          {roles.map(role => (
            <option key={role.id} value={role.name}>{role.name}</option>
          ))}
        </select>
      </div>

      {/* Members Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                Member
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                Last Login
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredMembers.map(member => (
              <tr key={member.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={`${member.first_name} ${member.last_name}`}
                      size="md"
                    />
                    <div>
                      <p className="font-medium text-gray-900">
                        {member.first_name} {member.last_name}
                      </p>
                      <p className="text-sm text-gray-500">{member.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Shield size={14} className="text-gray-400" />
                    <span className="text-gray-700">{member.role}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <Badge className={statusBadgeClasses[member.status]}>
                    {member.status}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {member.last_login 
                    ? format(new Date(member.last_login), 'MMM d, yyyy')
                    : 'Never'
                  }
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <div className="relative">
                      <button
                        onClick={() => setActionMenuOpen(actionMenuOpen === member.id ? null : member.id)}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                      >
                        <MoreVertical size={18} className="text-gray-500" />
                      </button>
                      
                      {actionMenuOpen === member.id && (
                        <>
                          <div 
                            className="fixed inset-0" 
                            onClick={() => setActionMenuOpen(null)} 
                          />
                          <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border py-1 z-10">
                            <button
                              onClick={() => {
                                setSelectedMember(member);
                                setShowEditModal(true);
                                setActionMenuOpen(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50"
                            >
                              Edit Role
                            </button>
                            {member.status === 'pending' && (
                              <button
                                onClick={() => {
                                  handleResendInvite(member.id);
                                  setActionMenuOpen(null);
                                }}
                                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50"
                              >
                                Resend Invite
                              </button>
                            )}
                            <button
                              onClick={() => {
                                handleToggleStatus(member);
                                setActionMenuOpen(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50"
                            >
                              {member.status === 'active' ? 'Disable' : 'Enable'}
                            </button>
                            <button
                              onClick={() => {
                                handleRemoveMember(member.id);
                                setActionMenuOpen(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                            >
                              Remove
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredMembers.length === 0 && (
          <div className="text-center py-12">
            <Users className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">No team members found</p>
          </div>
        )}
      </div>

      {/* Invite Modal */}
      <InviteMemberModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        roles={roles}
        onInvite={(member) => {
          setMembers(prev => [...prev, member]);
          setShowInviteModal(false);
        }}
      />

      {/* Edit Modal */}
      {selectedMember && (
        <EditMemberModal
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setSelectedMember(null);
          }}
          member={selectedMember}
          roles={roles}
          onUpdate={(updated) => {
            setMembers(prev => prev.map(m => m.id === updated.id ? updated : m));
            setShowEditModal(false);
            setSelectedMember(null);
          }}
        />
      )}
    </div>
  );
};

// Invite Member Modal
interface InviteMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  roles: Role[];
  onInvite: (member: TeamMember) => void;
}

const InviteMemberModal: React.FC<InviteMemberModalProps> = ({
  isOpen,
  onClose,
  roles,
  onInvite
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    role: '',
    properties: [] as string[]
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.role) return;

    try {
      setLoading(true);
      const member = await settingsApi.inviteTeamMember(formData);
      showToast('Invitation sent successfully', 'success');
      onInvite(member);
      setFormData({ email: '', role: '', properties: [] });
    } catch (error: any) {
      showToast(error.message || 'Failed to send invitation', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Invite Team Member">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email Address
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            placeholder="colleague@company.com"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Role
          </label>
          <select
            value={formData.role}
            onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Select a role</option>
            {roles.map(role => (
              <option key={role.id} value={role.name}>
                {role.name}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex gap-3">
            <Mail className="text-blue-600 flex-shrink-0 mt-0.5" size={18} />
            <div>
              <p className="text-sm font-medium text-blue-900">Invitation Email</p>
              <p className="text-sm text-blue-700 mt-1">
                An email will be sent with instructions to join your organization.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Send Invitation
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Edit Member Modal
interface EditMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: TeamMember;
  roles: Role[];
  onUpdate: (member: TeamMember) => void;
}

const EditMemberModal: React.FC<EditMemberModalProps> = ({
  isOpen,
  onClose,
  member,
  roles,
  onUpdate
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState(member.role);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
      const updated = await settingsApi.updateTeamMember(member.id, { role: selectedRole });
      showToast('Team member updated', 'success');
      onUpdate(updated);
    } catch (error) {
      showToast('Failed to update team member', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Team Member">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
          <Avatar
            name={`${member.first_name} ${member.last_name}`}
            size="lg"
          />
          <div>
            <p className="font-medium text-gray-900">
              {member.first_name} {member.last_name}
            </p>
            <p className="text-sm text-gray-500">{member.email}</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Role
          </label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            {roles.map(role => (
              <option key={role.id} value={role.name}>
                {role.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || selectedRole === member.role}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Save Changes
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TeamManagement;
