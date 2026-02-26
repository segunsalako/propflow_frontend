// Communications Dashboard
// Email templates, SMS campaigns, push notifications
// frontend/src/features/communications/CommunicationsDashboard.tsx

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Mail,
  MessageSquare,
  Bell,
  Send,
  Plus,
  Search,
  Filter,
  Calendar,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Edit,
  Trash2,
  Copy,
  Eye,
} from 'lucide-react';
import { format } from 'date-fns';
import api from '../../services/api';

interface EmailTemplate {
  id: string;
  name: string;
  slug: string;
  category: string;
  subject: string;
  active: boolean;
  created_at: string;
}

interface SMSCampaign {
  id: string;
  name: string;
  message: string;
  recipient_count: number;
  sent_count: number;
  failed_count: number;
  status: string;
  scheduled_at: string;
  created_at: string;
}

const TEMPLATE_CATEGORIES = [
  { id: 'lease', name: 'Lease', color: 'bg-blue-100 text-blue-600' },
  { id: 'payment', name: 'Payment', color: 'bg-green-100 text-green-600' },
  { id: 'maintenance', name: 'Maintenance', color: 'bg-orange-100 text-orange-600' },
  { id: 'marketing', name: 'Marketing', color: 'bg-purple-100 text-purple-600' },
  { id: 'announcement', name: 'Announcement', color: 'bg-pink-100 text-pink-600' },
  { id: 'reminder', name: 'Reminder', color: 'bg-yellow-100 text-yellow-600' },
];

export default function CommunicationsDashboard() {
  const [activeTab, setActiveTab] = useState<'templates' | 'campaigns' | 'history'>('templates');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);

  const queryClient = useQueryClient();

  // Fetch email templates
  const { data: templates } = useQuery<EmailTemplate[]>({
    queryKey: ['email-templates', selectedCategory],
    queryFn: () =>
      api.get('/communications/templates', {
        params: { category: selectedCategory !== 'all' ? selectedCategory : undefined },
      }).then((res) => res.data),
  });

  // Fetch SMS campaigns
  const { data: campaigns } = useQuery<SMSCampaign[]>({
    queryKey: ['sms-campaigns'],
    queryFn: () => api.get('/communications/campaigns').then((res) => res.data),
  });

  // Fetch communication history
  const { data: history } = useQuery({
    queryKey: ['communication-history'],
    queryFn: () => api.get('/communications/history').then((res) => res.data),
  });

  // Fetch stats
  const { data: stats } = useQuery({
    queryKey: ['communication-stats'],
    queryFn: () => api.get('/communications/stats').then((res) => res.data),
  });

  const filteredTemplates = templates?.filter((t) =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getCategoryConfig = (categoryId: string) => {
    return TEMPLATE_CATEGORIES.find((c) => c.id === categoryId) || { name: categoryId, color: 'bg-gray-100 text-gray-600' };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">Communications</h1>
              <p className="mt-1 text-violet-100">
                Email templates, SMS campaigns, and notifications
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCampaignModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition"
              >
                <MessageSquare size={18} />
                New Campaign
              </button>
              <button
                onClick={() => setShowTemplateModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg text-violet-600 hover:bg-violet-50 transition"
              >
                <Plus size={18} />
                New Template
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Mail className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Emails Sent</p>
                <p className="text-xl font-bold text-gray-900">{stats?.emails_sent || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <MessageSquare className="text-green-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">SMS Sent</p>
                <p className="text-xl font-bold text-gray-900">{stats?.sms_sent || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Bell className="text-purple-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Push Sent</p>
                <p className="text-xl font-bold text-gray-900">{stats?.push_sent || 0}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <FileText className="text-orange-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-500">Templates</p>
                <p className="text-xl font-bold text-gray-900">{templates?.length || 0}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex gap-8">
            {[
              { id: 'templates', label: 'Email Templates', icon: Mail },
              { id: 'campaigns', label: 'SMS Campaigns', icon: MessageSquare },
              { id: 'history', label: 'History', icon: Clock },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 pb-4 text-sm font-medium border-b-2 transition ${
                  activeTab === tab.id
                    ? 'border-violet-600 text-violet-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <tab.icon size={16} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {activeTab === 'templates' && (
          <>
            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      placeholder="Search templates..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>

                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-2"
                >
                  <option value="all">All Categories</option>
                  {TEMPLATE_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Templates Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates?.map((template) => {
                const category = getCategoryConfig(template.category);

                return (
                  <div
                    key={template.id}
                    className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded ${category.color}`}>
                        {category.name}
                      </span>
                      <div className="flex gap-1">
                        <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded">
                          <Eye size={16} />
                        </button>
                        <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded">
                          <Edit size={16} />
                        </button>
                        <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded">
                          <Copy size={16} />
                        </button>
                      </div>
                    </div>

                    <h3 className="font-semibold text-gray-900 mb-1">{template.name}</h3>
                    <p className="text-sm text-gray-500 mb-4 line-clamp-2">{template.subject}</p>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <span className={`text-xs ${template.active ? 'text-green-600' : 'text-gray-400'}`}>
                        {template.active ? '● Active' : '○ Inactive'}
                      </span>
                      <button className="text-sm text-violet-600 font-medium hover:text-violet-700">
                        Use Template →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'campaigns' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">SMS Campaigns</h3>
                <button
                  onClick={() => setShowCampaignModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
                >
                  <Plus size={16} />
                  New Campaign
                </button>
              </div>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Campaign</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Recipients</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Delivery</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {campaigns?.map((campaign) => (
                  <tr key={campaign.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{campaign.name}</p>
                      <p className="text-sm text-gray-500 truncate max-w-xs">{campaign.message}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <Users size={14} className="text-gray-400" />
                        <span className="text-gray-600">{campaign.recipient_count}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        campaign.status === 'completed' ? 'bg-green-100 text-green-600' :
                        campaign.status === 'sending' ? 'bg-blue-100 text-blue-600' :
                        campaign.status === 'scheduled' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {campaign.status === 'completed' && <CheckCircle size={12} />}
                        {campaign.status === 'scheduled' && <Clock size={12} />}
                        {campaign.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {campaign.sent_count}/{campaign.recipient_count}
                      {campaign.failed_count > 0 && (
                        <span className="text-red-500 ml-1">
                          ({campaign.failed_count} failed)
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-sm">
                      {format(new Date(campaign.created_at), 'MMM d, yyyy')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-violet-600 hover:text-violet-700 font-medium text-sm">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Communication History</h3>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Recipient</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Channel</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {history?.map((item: any) => {
                  const channels = JSON.parse(item.channels || '[]');
                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {item.recipient_name || `ID: ${item.recipient_id}`}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-1">
                          {channels.includes('email') && (
                            <span className="p-1 bg-blue-100 rounded">
                              <Mail size={12} className="text-blue-600" />
                            </span>
                          )}
                          {channels.includes('sms') && (
                            <span className="p-1 bg-green-100 rounded">
                              <MessageSquare size={12} className="text-green-600" />
                            </span>
                          )}
                          {channels.includes('push') && (
                            <span className="p-1 bg-purple-100 rounded">
                              <Bell size={12} className="text-purple-600" />
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 truncate max-w-xs">
                        {item.subject}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-medium px-2 py-1 rounded bg-gray-100 text-gray-600 capitalize">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-sm">
                        {format(new Date(item.created_at), 'MMM d, h:mm a')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Template Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Create Email Template</h2>
            </div>
            <div className="p-6">
              <p className="text-gray-500">Email template builder coming soon...</p>
            </div>
            <div className="p-6 border-t border-gray-200">
              <button
                onClick={() => setShowTemplateModal(false)}
                className="w-full py-3 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Campaign Modal */}
      {showCampaignModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Create SMS Campaign</h2>
            </div>
            <div className="p-6">
              <p className="text-gray-500">SMS campaign builder coming soon...</p>
            </div>
            <div className="p-6 border-t border-gray-200">
              <button
                onClick={() => setShowCampaignModal(false)}
                className="w-full py-3 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
