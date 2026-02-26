// Tenant Communication Hub Component
// src/features/communications/CommunicationHub.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  Search,
  Filter,
  Plus,
  Paperclip,
  Image,
  FileText,
  Mail,
  Phone,
  Bell,
  Users,
  Building,
  Clock,
  Check,
  CheckCheck,
  MoreVertical,
  Loader2,
  Star,
  Archive,
  Trash2,
  Reply,
  Forward,
  X
} from 'lucide-react';
import { format, formatDistanceToNow, isToday, isYesterday, parseISO } from 'date-fns';
import { useToast } from '../../hooks/useToast';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common';
import apiClient from '../../api/client';

interface Conversation {
  id: string;
  type: 'individual' | 'group' | 'announcement';
  participants: Participant[];
  subject?: string;
  last_message?: Message;
  unread_count: number;
  is_starred: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

interface Participant {
  id: string;
  name: string;
  avatar_url?: string;
  type: 'tenant' | 'staff' | 'vendor';
  property_name?: string;
  unit_number?: string;
  email?: string;
  phone?: string;
}

interface Message {
  id: string;
  conversation_id: string;
  sender: Participant;
  content: string;
  attachments?: Attachment[];
  read_by: string[];
  created_at: string;
}

interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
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
  sendMessage: async (conversationId: string, content: string, attachments?: File[]): Promise<Message> => {
    const formData = new FormData();
    formData.append('content', content);
    attachments?.forEach(file => formData.append('attachments', file));
    const response = await apiClient.post(`/communications/conversations/${conversationId}/messages`, formData);
    return response.data;
  },
  createConversation: async (participantIds: string[], subject?: string): Promise<Conversation> => {
    const response = await apiClient.post('/communications/conversations', { participant_ids: participantIds, subject });
    return response.data;
  },
  toggleStar: async (id: string): Promise<void> => {
    await apiClient.post(`/communications/conversations/${id}/star`);
  },
  archive: async (id: string): Promise<void> => {
    await apiClient.post(`/communications/conversations/${id}/archive`);
  },
  markAsRead: async (id: string): Promise<void> => {
    await apiClient.post(`/communications/conversations/${id}/read`);
  },
  searchTenants: async (query: string): Promise<Participant[]> => {
    const response = await apiClient.get('/tenants/search', { params: { q: query } });
    return response.data;
  }
};

export const CommunicationHub: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'starred' | 'archived'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewConversation, setShowNewConversation] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachments, setAttachments] = useState<File[]>([]);

  useEffect(() => {
    loadConversations();
  }, [filter]);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const data = await communicationApi.getConversations(filter);
      setConversations(data);
    } catch (error) {
      showToast('Failed to load conversations', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      const data = await communicationApi.getMessages(conversationId);
      setMessages(data);
      await communicationApi.markAsRead(conversationId);
      setConversations(prev => prev.map(c => 
        c.id === conversationId ? { ...c, unread_count: 0 } : c
      ));
    } catch (error) {
      showToast('Failed to load messages', 'error');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!selectedConversation || (!messageInput.trim() && attachments.length === 0)) return;

    try {
      setSending(true);
      const newMessage = await communicationApi.sendMessage(
        selectedConversation.id,
        messageInput,
        attachments
      );
      setMessages(prev => [...prev, newMessage]);
      setMessageInput('');
      setAttachments([]);
    } catch (error) {
      showToast('Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachments(prev => [...prev, ...files]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleToggleStar = async (conversation: Conversation) => {
    try {
      await communicationApi.toggleStar(conversation.id);
      setConversations(prev => prev.map(c =>
        c.id === conversation.id ? { ...c, is_starred: !c.is_starred } : c
      ));
    } catch (error) {
      showToast('Failed to update', 'error');
    }
  };

  const handleArchive = async (conversation: Conversation) => {
    try {
      await communicationApi.archive(conversation.id);
      loadConversations();
      if (selectedConversation?.id === conversation.id) {
        setSelectedConversation(null);
      }
      showToast('Conversation archived', 'success');
    } catch (error) {
      showToast('Failed to archive', 'error');
    }
  };

  const filteredConversations = conversations.filter(c => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        c.participants.some(p => p.name.toLowerCase().includes(query)) ||
        c.subject?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const getConversationName = (conversation: Conversation): string => {
    if (conversation.subject) return conversation.subject;
    const otherParticipants = conversation.participants.filter(p => p.type !== 'staff');
    if (otherParticipants.length === 1) return otherParticipants[0].name;
    if (otherParticipants.length === 2) return otherParticipants.map(p => p.name).join(', ');
    return `${otherParticipants[0].name} and ${otherParticipants.length - 1} others`;
  };

  const formatMessageTime = (dateStr: string): string => {
    const date = parseISO(dateStr);
    if (isToday(date)) return format(date, 'h:mm a');
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMM d');
  };

  const totalUnread = conversations.reduce((sum, c) => sum + c.unread_count, 0);

  return (
    <div className="h-[calc(100vh-200px)] flex bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 border-r flex flex-col">
        {/* Header */}
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Messages</h2>
            <button
              onClick={() => setShowNewConversation(true)}
              className="p-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
            >
              <Plus size={18} />
            </button>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 mt-3">
            {[
              { id: 'all', label: 'All' },
              { id: 'unread', label: `Unread${totalUnread > 0 ? ` (${totalUnread})` : ''}` },
              { id: 'starred', label: 'Starred' },
              { id: 'archived', label: 'Archived' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id as any)}
                className={`px-3 py-1 text-sm rounded-full transition ${
                  filter === f.id
                    ? 'bg-violet-100 text-violet-700'
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="animate-spin text-violet-600" size={24} />
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <MessageSquare className="mx-auto mb-2 text-gray-300" size={32} />
              <p>No conversations</p>
            </div>
          ) : (
            filteredConversations.map(conversation => {
              const isActive = selectedConversation?.id === conversation.id;
              const hasUnread = conversation.unread_count > 0;

              return (
                <div
                  key={conversation.id}
                  onClick={() => setSelectedConversation(conversation)}
                  className={`
                    p-4 cursor-pointer border-b transition
                    ${isActive ? 'bg-violet-50' : 'hover:bg-gray-50'}
                    ${hasUnread ? 'bg-violet-50/50' : ''}
                  `}
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className="relative">
                      {conversation.participants[0]?.avatar_url ? (
                        <img
                          src={conversation.participants[0].avatar_url}
                          alt=""
                          className="w-10 h-10 rounded-full"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center">
                          <span className="text-violet-600 font-semibold">
                            {conversation.participants[0]?.name.charAt(0)}
                          </span>
                        </div>
                      )}
                      {conversation.type === 'group' && (
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gray-600 rounded-full flex items-center justify-center text-white text-xs">
                          {conversation.participants.length}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className={`truncate ${hasUnread ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                          {getConversationName(conversation)}
                        </p>
                        <div className="flex items-center gap-1">
                          {conversation.is_starred && (
                            <Star size={14} className="text-amber-500 fill-amber-500" />
                          )}
                          {conversation.last_message && (
                            <span className="text-xs text-gray-400">
                              {formatMessageTime(conversation.last_message.created_at)}
                            </span>
                          )}
                        </div>
                      </div>
                      {conversation.last_message && (
                        <p className={`text-sm truncate mt-0.5 ${hasUnread ? 'text-gray-700' : 'text-gray-500'}`}>
                          {conversation.last_message.content}
                        </p>
                      )}
                      {conversation.participants[0]?.property_name && (
                        <p className="text-xs text-gray-400 mt-1">
                          {conversation.participants[0].property_name}
                          {conversation.participants[0].unit_number && ` #${conversation.participants[0].unit_number}`}
                        </p>
                      )}
                    </div>

                    {hasUnread && (
                      <div className="w-5 h-5 bg-violet-600 rounded-full flex items-center justify-center text-white text-xs">
                        {conversation.unread_count}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b flex items-center justify-between">
              <div className="flex items-center gap-3">
                {selectedConversation.participants[0]?.avatar_url ? (
                  <img
                    src={selectedConversation.participants[0].avatar_url}
                    alt=""
                    className="w-10 h-10 rounded-full"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center">
                    <span className="text-violet-600 font-semibold">
                      {selectedConversation.participants[0]?.name.charAt(0)}
                    </span>
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {getConversationName(selectedConversation)}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {selectedConversation.participants[0]?.property_name}
                    {selectedConversation.participants[0]?.unit_number && 
                      ` • Unit ${selectedConversation.participants[0].unit_number}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleStar(selectedConversation)}
                  className={`p-2 rounded-lg hover:bg-gray-100 ${
                    selectedConversation.is_starred ? 'text-amber-500' : 'text-gray-400'
                  }`}
                >
                  <Star size={18} className={selectedConversation.is_starred ? 'fill-amber-500' : ''} />
                </button>
                <button
                  onClick={() => handleArchive(selectedConversation)}
                  className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg"
                >
                  <Archive size={18} />
                </button>
                <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg">
                  <MoreVertical size={18} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map(message => {
                const isOwnMessage = message.sender.type === 'staff';

                return (
                  <div
                    key={message.id}
                    className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] ${isOwnMessage ? 'order-2' : ''}`}>
                      <div
                        className={`
                          rounded-2xl px-4 py-2
                          ${isOwnMessage
                            ? 'bg-violet-600 text-white rounded-br-none'
                            : 'bg-gray-100 text-gray-900 rounded-bl-none'}
                        `}
                      >
                        {!isOwnMessage && (
                          <p className="text-xs font-medium text-violet-600 mb-1">
                            {message.sender.name}
                          </p>
                        )}
                        <p className="whitespace-pre-wrap">{message.content}</p>
                        
                        {message.attachments && message.attachments.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {message.attachments.map(attachment => (
                              <a
                                key={attachment.id}
                                href={attachment.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`
                                  flex items-center gap-2 text-sm
                                  ${isOwnMessage ? 'text-violet-100 hover:text-white' : 'text-violet-600 hover:text-violet-700'}
                                `}
                              >
                                <FileText size={14} />
                                {attachment.name}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                      <p className={`text-xs text-gray-400 mt-1 ${isOwnMessage ? 'text-right' : ''}`}>
                        {format(parseISO(message.created_at), 'h:mm a')}
                        {isOwnMessage && (
                          <span className="ml-1">
                            {message.read_by.length > 0 ? (
                              <CheckCheck className="inline" size={12} />
                            ) : (
                              <Check className="inline" size={12} />
                            )}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t">
              {/* Attachments Preview */}
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  {attachments.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-lg"
                    >
                      <FileText size={14} className="text-gray-500" />
                      <span className="text-sm truncate max-w-32">{file.name}</span>
                      <button
                        onClick={() => removeAttachment(index)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-end gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  <Paperclip size={20} />
                </button>
                <div className="flex-1 relative">
                  <textarea
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Type a message..."
                    rows={1}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-violet-500 resize-none"
                  />
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={sending || (!messageInput.trim() && attachments.length === 0)}
                  className="p-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50"
                >
                  {sending ? (
                    <Loader2 size={20} className="animate-spin" />
                  ) : (
                    <Send size={20} />
                  )}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <MessageSquare className="mx-auto mb-4 text-gray-300" size={48} />
              <h3 className="font-semibold text-gray-900">Select a conversation</h3>
              <p className="mt-1">Choose from your existing conversations or start a new one</p>
            </div>
          </div>
        )}
      </div>

      {/* New Conversation Modal */}
      {showNewConversation && (
        <NewConversationModal
          onClose={() => setShowNewConversation(false)}
          onCreated={(conversation) => {
            setShowNewConversation(false);
            setSelectedConversation(conversation);
            loadConversations();
          }}
        />
      )}
    </div>
  );
};

// New Conversation Modal
interface NewConversationModalProps {
  onClose: () => void;
  onCreated: (conversation: Conversation) => void;
}

const NewConversationModal: React.FC<NewConversationModalProps> = ({
  onClose,
  onCreated
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Participant[]>([]);
  const [selectedParticipants, setSelectedParticipants] = useState<Participant[]>([]);
  const [subject, setSubject] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      searchTenants();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const searchTenants = async () => {
    try {
      setSearching(true);
      const results = await communicationApi.searchTenants(searchQuery);
      setSearchResults(results.filter(r => !selectedParticipants.some(p => p.id === r.id)));
    } catch (error) {
      // Handle error
    } finally {
      setSearching(false);
    }
  };

  const addParticipant = (participant: Participant) => {
    setSelectedParticipants(prev => [...prev, participant]);
    setSearchQuery('');
    setSearchResults([]);
  };

  const removeParticipant = (id: string) => {
    setSelectedParticipants(prev => prev.filter(p => p.id !== id));
  };

  const handleCreate = async () => {
    if (selectedParticipants.length === 0) return;

    try {
      setLoading(true);
      const conversation = await communicationApi.createConversation(
        selectedParticipants.map(p => p.id),
        selectedParticipants.length > 1 ? subject : undefined
      );
      showToast('Conversation created', 'success');
      onCreated(conversation);
    } catch (error) {
      showToast('Failed to create conversation', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="New Conversation" size="md">
      <div className="space-y-4">
        {/* Selected Participants */}
        {selectedParticipants.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selectedParticipants.map(participant => (
              <span
                key={participant.id}
                className="inline-flex items-center gap-1 px-3 py-1 bg-violet-100 text-violet-700 rounded-full"
              >
                {participant.name}
                <button
                  onClick={() => removeParticipant(participant.id)}
                  className="hover:text-violet-900"
                >
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tenants..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
          />
          {searching && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-gray-400" size={18} />
          )}
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="border rounded-lg max-h-48 overflow-y-auto">
            {searchResults.map(participant => (
              <button
                key={participant.id}
                onClick={() => addParticipant(participant)}
                className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 text-left"
              >
                <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center">
                  <span className="text-violet-600 font-semibold">
                    {participant.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{participant.name}</p>
                  <p className="text-sm text-gray-500">
                    {participant.property_name}
                    {participant.unit_number && ` • Unit ${participant.unit_number}`}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Subject (for group) */}
        {selectedParticipants.length > 1 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subject (optional)
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Conversation subject..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500"
            />
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={loading || selectedParticipants.length === 0}
            className="px-4 py-2 bg-violet-600 text-white font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            Start Conversation
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default CommunicationHub;
