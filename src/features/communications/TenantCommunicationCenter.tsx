// Tenant Communication Center Component
// src/features/communications/TenantCommunicationCenter.tsx

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  MessageSquare,
  Mail,
  Phone,
  Bell,
  Send,
  Search,
  Filter,
  Plus,
  User,
  Users,
  Building,
  Calendar,
  Clock,
  CheckCircle,
  AlertTriangle,
  Paperclip,
  Image,
  FileText,
  Download,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  Star,
  Archive,
  Pin,
  ChevronRight,
  ChevronDown,
  Loader2,
  RefreshCw,
  Settings,
  Megaphone,
  MessageCircle,
  Inbox,
  SendHorizontal,
  Reply,
  Forward,
  Tag
} from 'lucide-react';
import { format, parseISO, formatDistanceToNow, isToday, isYesterday } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Conversation {
  id: string;
  tenant_id: string;
  tenant_name: string;
  tenant_email: string;
  tenant_phone?: string;
  tenant_avatar?: string;
  property_id: string;
  property_name: string;
  unit_number?: string;
  subject?: string;
  last_message: Message;
  unread_count: number;
  is_starred: boolean;
  is_archived: boolean;
  is_pinned: boolean;
  tags: string[];
  created_at: string;
  updated_at: string;
}

interface Message {
  id: string;
  conversation_id: string;
  sender_type: 'tenant' | 'staff' | 'system';
  sender_id: string;
  sender_name: string;
  content: string;
  attachments: MessageAttachment[];
  is_read: boolean;
  read_at?: string;
  channel: 'email' | 'sms' | 'portal' | 'phone';
  created_at: string;
}

interface MessageAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  target_type: 'all' | 'property' | 'building' | 'custom';
  target_ids?: string[];
  target_names?: string[];
  channels: ('email' | 'sms' | 'portal')[];
  priority: 'normal' | 'high' | 'urgent';
  status: 'draft' | 'scheduled' | 'sent';
  scheduled_at?: string;
  sent_at?: string;
  recipients_count: number;
  read_count: number;
  created_by: string;
  created_at: string;
}

interface CommunicationTemplate {
  id: string;
  name: string;
  category: string;
  subject: string;
  content: string;
  variables: string[];
}

interface CommunicationStats {
  total_conversations: number;
  unread_messages: number;
  avg_response_time_hours: number;
  messages_today: number;
  messages_this_week: number;
  pending_announcements: number;
}

const communicationApi = {
  getConversations: async (filter?: string): Promise<Conversation[]> => {
    const response = await apiClient.get('/communications/conversations', { params: { filter } });
    return response.data;
  },
  getConversation: async (id: string): Promise<Conversation> => {
    const response = await apiClient.get(`/communications/conversations/${id}`);
    return response.data;
  },
  getMessages: async (conversationId: string): Promise<Message[]> => {
    const response = await apiClient.get(`/communications/conversations/${conversationId}/messages`);
    return response.data;
  },
  sendMessage: async (conversationId: string, content: string, channel: string, attachments?: File[]): Promise<Message> => {
    const formData = new FormData();
    formData.append('content', content);
    formData.append('channel', channel);
    attachments?.forEach(file => formData.append('attachments', file));
    const response = await apiClient.post(`/communications/conversations/${conversationId}/messages`, formData);
    return response.data;
  },
  markAsRead: async (conversationId: string): Promise<void> => {
    await apiClient.post(`/communications/conversations/${conversationId}/read`);
  },
  toggleStar: async (conversationId: string): Promise<void> => {
    await apiClient.post(`/communications/conversations/${conversationId}/star`);
  },
  toggleArchive: async (conversationId: string): Promise<void> => {
    await apiClient.post(`/communications/conversations/${conversationId}/archive`);
  },
  togglePin: async (conversationId: string): Promise<void> => {
    await apiClient.post(`/communications/conversations/${conversationId}/pin`);
  },
  getAnnouncements: async (): Promise<Announcement[]> => {
    const response = await apiClient.get('/communications/announcements');
    return response.data;
  },
  createAnnouncement: async (data: Partial<Announcement>): Promise<Announcement> => {
    const response = await apiClient.post('/communications/announcements', data);
    return response.data;
  },
  sendAnnouncement: async (id: string): Promise<void> => {
    await apiClient.post(`/communications/announcements/${id}/send`);
  },
  getTemplates: async (): Promise<CommunicationTemplate[]> => {
    const response = await apiClient.get('/communications/templates');
    return response.data;
  },
  getStats: async (): Promise<CommunicationStats> => {
    const response = await apiClient.get('/communications/stats');
    return response.data;
  },
  startConversation: async (tenantId: string, subject: string, message: string, channel: string): Promise<Conversation> => {
    const response = await apiClient.post('/communications/conversations', {
      tenant_id: tenantId,
      subject,
      message,
      channel
    });
    return response.data;
  }
};

const channelConfig = {
  email: { label: 'Email', icon: Mail, color: 'bg-blue-100 text-blue-700' },
  sms: { label: 'SMS', icon: MessageSquare, color: 'bg-emerald-100 text-emerald-700' },
  portal: { label: 'Portal', icon: MessageCircle, color: 'bg-violet-100 text-violet-700' },
  phone: { label: 'Phone', icon: Phone, color: 'bg-amber-100 text-amber-700' }
};

const priorityConfig = {
  normal: { label: 'Normal', color: 'bg-gray-100 text-gray-600' },
  high: { label: 'High', color: 'bg-amber-100 text-amber-700' },
  urgent: { label: 'Urgent', color: 'bg-red-100 text-red-700' }
};

export const TenantCommunicationCenter: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [stats, setStats] = useState<CommunicationStats | null>(null);
  const [filter, setFilter] = useState<string>('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'messages' | 'announcements'>('messages');
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    loadData();
  }, [filter]);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [conversationsData, statsData, announcementsData] = await Promise.all([
        communicationApi.getConversations(filter),
        communicationApi.getStats(),
        communicationApi.getAnnouncements()
      ]);
      setConversations(conversationsData);
      setStats(statsData);
      setAnnouncements(announcementsData);
    } catch (error) {
      showToast('Failed to load communications', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const messagesData = await communicationApi.getMessages(conversationId);
      setMessages(messagesData);
      await communicationApi.markAsRead(conversationId);
    } catch (error) {
      showToast('Failed to load messages', 'error');
    }
  };

  const handleSendMessage = async (content: string, channel: string) => {
    if (!selectedConversation || !content.trim()) return;
    
    try {
      const newMessage = await communicationApi.sendMessage(
        selectedConversation.id,
        content,
        channel
      );
      setMessages([...messages, newMessage]);
      loadData();
    } catch (error) {
      showToast('Failed to send message', 'error');
    }
  };

  const handleToggleStar = async (conversation: Conversation) => {
    try {
      await communicationApi.toggleStar(conversation.id);
      loadData();
    } catch (error) {
      showToast('Failed to update', 'error');
    }
  };

  const handleToggleArchive = async (conversation: Conversation) => {
    try {
      await communicationApi.toggleArchive(conversation.id);
      loadData();
      if (selectedConversation?.id === conversation.id) {
        setSelectedConversation(null);
      }
    } catch (error) {
      showToast('Failed to archive', 'error');
    }
  };

  const filteredConversations = useMemo(() => {
    let filtered = conversations;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(c =>
        c.tenant_name.toLowerCase().includes(query) ||
        c.property_name.toLowerCase().includes(query) ||
        c.subject?.toLowerCase().includes(query) ||
        c.last_message.content.toLowerCase().includes(query)
      );
    }
    
    // Sort: pinned first, then by date
    return filtered.sort((a, b) => {
      if (a.is_pinned && !b.is_pinned) return -1;
      if (!a.is_pinned && b.is_pinned) return 1;
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
  }, [conversations, searchQuery]);

  const formatMessageDate = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isToday(date)) return format(date, 'h:mm a');
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMM d');
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-violet-600" size={32} />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Communication Center</h1>
          <p className="text-gray-500 mt-1">Manage tenant communications</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAnnouncementModal(true)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
          >
            <Megaphone size={18} />
            Announcement
          </button>
          <button
            onClick={() => setShowComposeModal(true)}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 flex items-center gap-2"
          >
            <Plus size={18} />
            New Message
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      {stats && (
        <div className="grid grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Unread</p>
                <p className="text-2xl font-bold text-red-600">{stats.unread_messages}</p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <Inbox className="text-red-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Today</p>
                <p className="text-2xl font-bold text-blue-600">{stats.messages_today}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <MessageSquare className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">This Week</p>
                <p className="text-2xl font-bold text-violet-600">{stats.messages_this_week}</p>
              </div>
              <div className="p-2 bg-violet-100 rounded-lg">
                <Calendar className="text-violet-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg Response</p>
                <p className="text-2xl font-bold text-emerald-600">{stats.avg_response_time_hours}h</p>
              </div>
              <div className="p-2 bg-emerald-100 rounded-lg">
                <Clock className="text-emerald-600" size={20} />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Conversations</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_conversations}</p>
              </div>
              <div className="p-2 bg-gray-100 rounded-lg">
                <Users className="text-gray-600" size={20} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-4 mb-4 border-b">
        <button
          onClick={() => setActiveTab('messages')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px flex items-center gap-2 ${
            activeTab === 'messages'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <MessageSquare size={18} />
          Messages
          {stats && stats.unread_messages > 0 && (
            <span className="px-2 py-0.5 text-xs bg-red-500 text-white rounded-full">
              {stats.unread_messages}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('announcements')}
          className={`px-4 py-3 font-medium border-b-2 -mb-px flex items-center gap-2 ${
            activeTab === 'announcements'
              ? 'border-violet-500 text-violet-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Megaphone size={18} />
          Announcements ({announcements.length})
        </button>
      </div>

      {/* Messages Tab */}
      {activeTab === 'messages' && (
        <div className="flex-1 flex bg-white rounded-xl shadow-sm overflow-hidden">
          {/* Conversation List */}
          <div className="w-80 border-r flex flex-col">
            {/* Search & Filters */}
            <div className="p-4 border-b">
              <div className="relative mb-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
                />
              </div>
              <div className="flex items-center gap-1">
                {[
                  { key: 'inbox', label: 'Inbox' },
                  { key: 'starred', label: 'Starred' },
                  { key: 'archived', label: 'Archived' }
                ].map(f => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`px-3 py-1.5 text-sm rounded-lg ${
                      filter === f.key
                        ? 'bg-violet-100 text-violet-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Conversation List */}
            <div className="flex-1 overflow-y-auto">
              {filteredConversations.map(conversation => (
                <ConversationItem
                  key={conversation.id}
                  conversation={conversation}
                  isSelected={selectedConversation?.id === conversation.id}
                  onSelect={() => setSelectedConversation(conversation)}
                  onStar={() => handleToggleStar(conversation)}
                  onArchive={() => handleToggleArchive(conversation)}
                  formatDate={formatMessageDate}
                />
              ))}

              {filteredConversations.length === 0 && (
                <div className="text-center py-12 px-4">
                  <MessageSquare className="mx-auto text-gray-300 mb-3" size={40} />
                  <p className="text-gray-500">No conversations found</p>
                </div>
              )}
            </div>
          </div>

          {/* Message View */}
          <div className="flex-1 flex flex-col">
            {selectedConversation ? (
              <MessageThread
                conversation={selectedConversation}
                messages={messages}
                onSendMessage={handleSendMessage}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageSquare className="mx-auto text-gray-300 mb-4" size={64} />
                  <h3 className="font-semibold text-gray-900">Select a conversation</h3>
                  <p className="text-gray-500 mt-1">Choose from the list or start a new message</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Announcements Tab */}
      {activeTab === 'announcements' && (
        <AnnouncementsList
          announcements={announcements}
          onSend={async (id) => {
            await communicationApi.sendAnnouncement(id);
            loadData();
          }}
        />
      )}

      {/* Compose Modal */}
      {showComposeModal && (
        <ComposeMessageModal
          onClose={() => setShowComposeModal(false)}
          onSent={() => {
            setShowComposeModal(false);
            loadData();
          }}
        />
      )}

      {/* Announcement Modal */}
      {showAnnouncementModal && (
        <CreateAnnouncementModal
          onClose={() => setShowAnnouncementModal(false)}
          onCreated={() => {
            setShowAnnouncementModal(false);
            loadData();
          }}
        />
      )}
    </div>
  );
};

// Conversation Item Component
interface ConversationItemProps {
  conversation: Conversation;
  isSelected: boolean;
  onSelect: () => void;
  onStar: () => void;
  onArchive: () => void;
  formatDate: (date: string) => string;
}

const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  isSelected,
  onSelect,
  onStar,
  onArchive,
  formatDate
}) => {
  const channel = channelConfig[conversation.last_message.channel];
  const ChannelIcon = channel.icon;

  return (
    <div
      onClick={onSelect}
      className={`p-4 border-b cursor-pointer transition ${
        isSelected ? 'bg-violet-50' : 'hover:bg-gray-50'
      } ${conversation.unread_count > 0 ? 'bg-blue-50/50' : ''}`}
    >
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          {conversation.tenant_avatar ? (
            <img
              src={conversation.tenant_avatar}
              alt={conversation.tenant_name}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 bg-violet-100 rounded-full flex items-center justify-center">
              <span className="font-bold text-violet-600">
                {conversation.tenant_name.charAt(0)}
              </span>
            </div>
          )}
          {conversation.is_pinned && (
            <Pin className="absolute -top-1 -right-1 text-violet-600" size={12} />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className={`font-medium truncate ${
              conversation.unread_count > 0 ? 'text-gray-900' : 'text-gray-700'
            }`}>
              {conversation.tenant_name}
            </h4>
            <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
              {formatDate(conversation.updated_at)}
            </span>
          </div>
          
          <p className="text-sm text-gray-500 truncate mb-1">
            {conversation.property_name}
            {conversation.unit_number && ` • Unit ${conversation.unit_number}`}
          </p>
          
          <div className="flex items-center gap-2">
            <ChannelIcon size={12} className="text-gray-400 flex-shrink-0" />
            <p className={`text-sm truncate ${
              conversation.unread_count > 0 ? 'font-medium text-gray-900' : 'text-gray-600'
            }`}>
              {conversation.last_message.content}
            </p>
          </div>
        </div>

        {/* Indicators */}
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          {conversation.unread_count > 0 && (
            <span className="px-2 py-0.5 text-xs bg-violet-600 text-white rounded-full">
              {conversation.unread_count}
            </span>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStar();
            }}
            className={`p-1 rounded ${
              conversation.is_starred ? 'text-amber-500' : 'text-gray-300 hover:text-amber-500'
            }`}
          >
            <Star size={14} fill={conversation.is_starred ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    </div>
  );
};

// Message Thread Component
interface MessageThreadProps {
  conversation: Conversation;
  messages: Message[];
  onSendMessage: (content: string, channel: string) => void;
}

const MessageThread: React.FC<MessageThreadProps> = ({
  conversation,
  messages,
  onSendMessage
}) => {
  const [newMessage, setNewMessage] = useState('');
  const [selectedChannel, setSelectedChannel] = useState<string>('email');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!newMessage.trim()) return;
    onSendMessage(newMessage, selectedChannel);
    setNewMessage('');
  };

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { [key: string]: Message[] } = {};
    messages.forEach(msg => {
      const date = format(parseISO(msg.created_at), 'yyyy-MM-dd');
      if (!groups[date]) groups[date] = [];
      groups[date].push(msg);
    });
    return groups;
  };

  const messageGroups = groupMessagesByDate(messages);

  const formatDateLabel = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMMM d, yyyy');
  };

  return (
    <>
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-violet-100 rounded-full flex items-center justify-center">
            <span className="font-bold text-violet-600">
              {conversation.tenant_name.charAt(0)}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{conversation.tenant_name}</h3>
            <p className="text-sm text-gray-500">
              {conversation.property_name}
              {conversation.unit_number && ` • Unit ${conversation.unit_number}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {conversation.tenant_email && (
            <a
              href={`mailto:${conversation.tenant_email}`}
              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
            >
              <Mail size={18} />
            </a>
          )}
          {conversation.tenant_phone && (
            <a
              href={`tel:${conversation.tenant_phone}`}
              className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg"
            >
              <Phone size={18} />
            </a>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        {Object.entries(messageGroups).map(([date, msgs]) => (
          <div key={date}>
            <div className="flex items-center justify-center my-4">
              <span className="px-3 py-1 text-xs text-gray-500 bg-gray-100 rounded-full">
                {formatDateLabel(date)}
              </span>
            </div>
            {msgs.map(message => (
              <MessageBubble key={message.id} message={message} />
            ))}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Compose */}
      <div className="p-4 border-t">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm text-gray-500">Send via:</span>
          {Object.entries(channelConfig).slice(0, 3).map(([key, config]) => {
            const Icon = config.icon;
            return (
              <button
                key={key}
                onClick={() => setSelectedChannel(key)}
                className={`px-3 py-1.5 text-sm rounded-lg flex items-center gap-1 ${
                  selectedChannel === key
                    ? config.color
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon size={14} />
                {config.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  handleSend();
                }
              }}
            />
          </div>
          <div className="flex flex-col gap-2">
            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
              <Paperclip size={20} />
            </button>
            <button
              onClick={handleSend}
              disabled={!newMessage.trim()}
              className="p-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50"
            >
              <SendHorizontal size={20} />
            </button>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          Press Ctrl+Enter to send
        </p>
      </div>
    </>
  );
};

// Message Bubble Component
interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isStaff = message.sender_type === 'staff';
  const isSystem = message.sender_type === 'system';
  const channel = channelConfig[message.channel];
  const ChannelIcon = channel.icon;

  if (isSystem) {
    return (
      <div className="flex justify-center my-4">
        <div className="px-4 py-2 bg-gray-100 rounded-lg text-sm text-gray-600">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex mb-4 ${isStaff ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[70%] ${isStaff ? 'order-2' : ''}`}>
        <div className={`rounded-2xl px-4 py-3 ${
          isStaff
            ? 'bg-violet-600 text-white rounded-br-md'
            : 'bg-gray-100 text-gray-900 rounded-bl-md'
        }`}>
          <p className="whitespace-pre-wrap">{message.content}</p>
          
          {message.attachments.length > 0 && (
            <div className="mt-2 space-y-1">
              {message.attachments.map(att => (
                <a
                  key={att.id}
                  href={att.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2 text-sm ${
                    isStaff ? 'text-violet-200 hover:text-white' : 'text-blue-600 hover:underline'
                  }`}
                >
                  <FileText size={14} />
                  {att.name}
                </a>
              ))}
            </div>
          )}
        </div>
        <div className={`flex items-center gap-2 mt-1 text-xs text-gray-500 ${
          isStaff ? 'justify-end' : 'justify-start'
        }`}>
          <ChannelIcon size={12} />
          <span>{format(parseISO(message.created_at), 'h:mm a')}</span>
          {isStaff && message.is_read && (
            <CheckCircle size={12} className="text-emerald-500" />
          )}
        </div>
      </div>
    </div>
  );
};

// Announcements List Component
interface AnnouncementsListProps {
  announcements: Announcement[];
  onSend: (id: string) => void;
}

const AnnouncementsList: React.FC<AnnouncementsListProps> = ({ announcements, onSend }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Announcement</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Target</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Channels</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Recipients</th>
            <th className="px-4 py-3 text-center text-sm font-medium text-gray-500">Status</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {announcements.map(announcement => {
            const priority = priorityConfig[announcement.priority];
            return (
              <tr key={announcement.id} className="hover:bg-gray-50">
                <td className="px-4 py-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900">{announcement.title}</p>
                      <Badge className={priority.color}>{priority.label}</Badge>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-1">{announcement.content}</p>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <p className="text-gray-600 capitalize">{announcement.target_type}</p>
                  {announcement.target_names && announcement.target_names.length > 0 && (
                    <p className="text-sm text-gray-500">{announcement.target_names.join(', ')}</p>
                  )}
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center justify-center gap-1">
                    {announcement.channels.map(ch => {
                      const config = channelConfig[ch];
                      const Icon = config.icon;
                      return (
                        <div
                          key={ch}
                          className={`p-1.5 rounded ${config.color}`}
                          title={config.label}
                        >
                          <Icon size={14} />
                        </div>
                      );
                    })}
                  </div>
                </td>
                <td className="px-4 py-4 text-center">
                  <p className="font-medium text-gray-900">{announcement.recipients_count}</p>
                  {announcement.status === 'sent' && (
                    <p className="text-xs text-gray-500">{announcement.read_count} read</p>
                  )}
                </td>
                <td className="px-4 py-4 text-center">
                  <Badge className={
                    announcement.status === 'sent' ? 'bg-emerald-100 text-emerald-700' :
                    announcement.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-600'
                  }>
                    {announcement.status}
                  </Badge>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center justify-end gap-1">
                    {announcement.status === 'draft' && (
                      <button
                        onClick={() => onSend(announcement.id)}
                        className="px-3 py-1.5 text-sm bg-violet-600 text-white rounded-lg hover:bg-violet-700"
                      >
                        Send
                      </button>
                    )}
                    <button className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg">
                      <Eye size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {announcements.length === 0 && (
        <div className="text-center py-12">
          <Megaphone className="mx-auto text-gray-300 mb-4" size={48} />
          <h3 className="font-semibold text-gray-900">No Announcements</h3>
          <p className="text-gray-500 mt-1">Create your first announcement</p>
        </div>
      )}
    </div>
  );
};

// Compose Message Modal
interface ComposeMessageModalProps {
  onClose: () => void;
  onSent: () => void;
}

const ComposeMessageModal: React.FC<ComposeMessageModalProps> = ({ onClose, onSent }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    tenant_id: '',
    subject: '',
    message: '',
    channel: 'email'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await communicationApi.startConversation(
        formData.tenant_id,
        formData.subject,
        formData.message,
        formData.channel
      );
      showToast('Message sent', 'success');
      onSent();
    } catch (error) {
      showToast('Failed to send message', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="New Message" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">To *</label>
          <select
            value={formData.tenant_id}
            onChange={(e) => setFormData(prev => ({ ...prev, tenant_id: e.target.value }))}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          >
            <option value="">Select tenant...</option>
            <option value="1">John Smith - Sunset Apartments #101</option>
            <option value="2">Sarah Johnson - Downtown Plaza #202</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
          <input
            type="text"
            value={formData.subject}
            onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
            placeholder="Message subject"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Send via</label>
          <div className="flex items-center gap-2">
            {Object.entries(channelConfig).slice(0, 3).map(([key, config]) => {
              const Icon = config.icon;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, channel: key }))}
                  className={`px-3 py-2 rounded-lg flex items-center gap-2 ${
                    formData.channel === key ? config.color : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <Icon size={16} />
                  {config.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
          <textarea
            value={formData.message}
            onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
            required
            rows={6}
            placeholder="Type your message..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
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
            <SendHorizontal size={16} />
            Send Message
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Create Announcement Modal
interface CreateAnnouncementModalProps {
  onClose: () => void;
  onCreated: () => void;
}

const CreateAnnouncementModal: React.FC<CreateAnnouncementModalProps> = ({ onClose, onCreated }) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    target_type: 'all' as const,
    target_ids: [] as string[],
    channels: ['email'] as string[],
    priority: 'normal' as const
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await communicationApi.createAnnouncement(formData);
      showToast('Announcement created', 'success');
      onCreated();
    } catch (error) {
      showToast('Failed to create announcement', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleChannel = (channel: string) => {
    setFormData(prev => ({
      ...prev,
      channels: prev.channels.includes(channel)
        ? prev.channels.filter(c => c !== channel)
        : [...prev.channels, channel]
    }));
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Create Announcement" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            required
            placeholder="Announcement title"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
            required
            rows={5}
            placeholder="Announcement content..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
            <select
              value={formData.target_type}
              onChange={(e) => setFormData(prev => ({ ...prev, target_type: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="all">All Tenants</option>
              <option value="property">Specific Property</option>
              <option value="building">Specific Building</option>
              <option value="custom">Custom Selection</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as any }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            >
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Send via</label>
          <div className="flex items-center gap-2">
            {Object.entries(channelConfig).slice(0, 3).map(([key, config]) => {
              const Icon = config.icon;
              const isSelected = formData.channels.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleChannel(key)}
                  className={`px-4 py-2 rounded-lg flex items-center gap-2 border-2 ${
                    isSelected
                      ? `${config.color} border-current`
                      : 'bg-gray-50 text-gray-600 border-transparent'
                  }`}
                >
                  <Icon size={16} />
                  {config.label}
                </button>
              );
            })}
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
            Create Announcement
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TenantCommunicationCenter;
