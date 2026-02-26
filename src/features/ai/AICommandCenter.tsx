// AI Command Center - Comprehensive AI Dashboard
// frontend/src/features/ai/AICommandCenter.tsx

import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  Brain,
  MessageSquare,
  TrendingUp,
  Users,
  Wrench,
  DollarSign,
  AlertTriangle,
  Target,
  BarChart3,
  Send,
  Bot,
  Building,
  Calendar,
  Mail,
  Phone,
  Zap,
  RefreshCw,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Star,
  Clock,
  CheckCircle,
  XCircle,
  Filter,
  Download,
  Settings,
  Sparkles
} from 'lucide-react';
import api from '../../services/api';

// ============================================
// TYPES
// ============================================

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  actions?: any[];
  suggestedReplies?: string[];
}

interface LeadScore {
  leadId: string;
  score: number;
  tier: 'hot' | 'warm' | 'nurture' | 'cold';
  factors: { name: string; points: number }[];
  recommendations: string[];
}

interface MarketAnalysis {
  market_positioning: {
    overall_position: string;
    rent_vs_market: { difference: number; percent: number };
    occupancy_vs_market: { difference: number };
  };
  recommendations: any[];
}

interface Forecast {
  monthly_forecast: any[];
  summary: {
    total_revenue: number;
    total_noi: number;
    avg_occupancy: string;
  };
}

// ============================================
// MAIN COMPONENT
// ============================================

const AICommandCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedProperty, setSelectedProperty] = useState<string | null>(null);

  const tabs = [
    { id: 'overview', label: 'AI Overview', icon: Brain },
    { id: 'chat', label: 'AI Assistant', icon: MessageSquare },
    { id: 'leads', label: 'Lead Intelligence', icon: Users },
    { id: 'market', label: 'Market Analysis', icon: TrendingUp },
    { id: 'forecast', label: 'Forecasting', icon: BarChart3 },
    { id: 'proactive', label: 'Proactive Messaging', icon: Zap },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Brain className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">AI Command Center</h1>
                <p className="text-indigo-100">Intelligent property management powered by Claude</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <PropertySelector
                selected={selectedProperty}
                onSelect={setSelectedProperty}
              />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium rounded-t-lg transition ${
                  activeTab === tab.id
                    ? 'bg-white text-indigo-600'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'overview' && <AIOverviewTab propertyId={selectedProperty} />}
        {activeTab === 'chat' && <AIChatTab propertyId={selectedProperty} />}
        {activeTab === 'leads' && <LeadIntelligenceTab propertyId={selectedProperty} />}
        {activeTab === 'market' && <MarketAnalysisTab propertyId={selectedProperty} />}
        {activeTab === 'forecast' && <ForecastingTab propertyId={selectedProperty} />}
        {activeTab === 'proactive' && <ProactiveMessagingTab propertyId={selectedProperty} />}
      </div>
    </div>
  );
};

// ============================================
// PROPERTY SELECTOR
// ============================================

const PropertySelector: React.FC<{
  selected: string | null;
  onSelect: (id: string | null) => void;
}> = ({ selected, onSelect }) => {
  const { data: properties } = useQuery({
    queryKey: ['properties'],
    queryFn: () => api.get('/properties').then(r => r.data)
  });

  return (
    <select
      value={selected || ''}
      onChange={(e) => onSelect(e.target.value || null)}
      className="px-4 py-2 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
    >
      <option value="" className="text-gray-900">All Properties</option>
      {properties?.map((p: any) => (
        <option key={p.id} value={p.id} className="text-gray-900">
          {p.name}
        </option>
      ))}
    </select>
  );
};

// ============================================
// AI OVERVIEW TAB
// ============================================

const AIOverviewTab: React.FC<{ propertyId: string | null }> = ({ propertyId }) => {
  const { data: insights, isLoading: insightsLoading } = useQuery({
    queryKey: ['ai-insights', propertyId],
    queryFn: () => api.get('/ai/insights', { params: { propertyId } }).then(r => r.data)
  });

  const { data: leadPipeline } = useQuery({
    queryKey: ['lead-pipeline', propertyId],
    queryFn: () => api.get('/leasing-ai/leads/pipeline', { params: { propertyId } }).then(r => r.data)
  });

  const { data: chatAnalytics } = useQuery({
    queryKey: ['chat-analytics', propertyId],
    queryFn: () => api.get('/leasing-ai/analytics', { params: { propertyId, days: 30 } }).then(r => r.data)
  });

  return (
    <div className="space-y-6">
      {/* AI Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="AI Conversations"
          value={chatAnalytics?.summary?.total_conversations || 0}
          subtitle="Last 30 days"
          icon={MessageSquare}
          color="indigo"
        />
        <StatCard
          title="Hot Leads"
          value={leadPipeline?.pipeline?.hot?.length || 0}
          subtitle="Ready to convert"
          icon={Target}
          color="red"
        />
        <StatCard
          title="Avg Response Time"
          value={`${Math.round((chatAnalytics?.summary?.avg_response_time_ms || 0) / 1000)}s`}
          subtitle="AI chatbot"
          icon={Clock}
          color="green"
        />
        <StatCard
          title="Tour Conversions"
          value={chatAnalytics?.summary?.tour_conversions || 0}
          subtitle="From AI chat"
          icon={Calendar}
          color="purple"
        />
      </div>

      {/* Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Insights */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Sparkles className="h-5 w-5 text-indigo-500 mr-2" />
              AI Insights
            </h3>
            <button className="text-sm text-indigo-600 hover:text-indigo-700">
              Refresh
            </button>
          </div>
          <div className="space-y-3">
            {insightsLoading ? (
              <div className="animate-pulse space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 bg-gray-100 rounded-lg" />
                ))}
              </div>
            ) : (
              insights?.insights?.slice(0, 5).map((insight: any, i: number) => (
                <InsightCard key={i} insight={insight} />
              ))
            )}
          </div>
        </div>

        {/* Lead Pipeline Summary */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Users className="h-5 w-5 text-indigo-500 mr-2" />
              Lead Pipeline
            </h3>
            <a href="#" className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center">
              View All <ChevronRight className="h-4 w-4" />
            </a>
          </div>
          <div className="space-y-4">
            <LeadTierBar tier="hot" count={leadPipeline?.pipeline?.hot?.length || 0} total={leadPipeline?.total || 1} />
            <LeadTierBar tier="warm" count={leadPipeline?.pipeline?.warm?.length || 0} total={leadPipeline?.total || 1} />
            <LeadTierBar tier="nurture" count={leadPipeline?.pipeline?.nurture?.length || 0} total={leadPipeline?.total || 1} />
            <LeadTierBar tier="cold" count={leadPipeline?.pipeline?.cold?.length || 0} total={leadPipeline?.total || 1} />
          </div>
        </div>
      </div>

      {/* Chat Analytics */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <BarChart3 className="h-5 w-5 text-indigo-500 mr-2" />
          Chat Intent Distribution
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {chatAnalytics?.by_intent?.slice(0, 5).map((intent: any) => (
            <div key={intent.intent} className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{intent.count}</div>
              <div className="text-sm text-gray-600 capitalize">
                {intent.intent?.replace(/_/g, ' ')}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Brain className="h-5 w-5 mr-2" />
          AI Recommendations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {insights?.recommendations?.slice(0, 3).map((rec: any, i: number) => (
            <div key={i} className="bg-white/10 backdrop-blur rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-medium">{rec.title}</h4>
                  <p className="text-sm text-white/80 mt-1">{rec.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================
// AI CHAT TAB
// ============================================

const AIChatTab: React.FC<{ propertyId: string | null }> = ({ propertyId }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sendMessage = useMutation({
    mutationFn: async (message: string) => {
      const response = await api.post('/ai/chat', {
        message,
        propertyId,
        context: messages.slice(-5)
      });
      return response.data;
    },
    onMutate: (message) => {
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: message,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, userMessage]);
      setInput('');
      setIsTyping(true);
    },
    onSuccess: (data) => {
      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
        actions: data.actionItems,
        suggestedReplies: data.followUpSuggestions
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    },
    onError: () => {
      setIsTyping(false);
    }
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      sendMessage.mutate(input.trim());
    }
  };

  const handleSuggestedReply = (reply: string) => {
    sendMessage.mutate(reply);
  };

  const quickActions = [
    'Show me vacant units',
    'What are the hot leads today?',
    'Summarize collections status',
    'Any maintenance emergencies?',
    'Show expiring leases this month'
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Chat Window */}
      <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border flex flex-col h-[600px]">
        {/* Chat Header */}
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Bot className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">PropFlow AI Assistant</h3>
              <p className="text-sm text-gray-500">Powered by Claude</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="flex items-center text-sm text-green-600">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />
              Online
            </span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-12">
              <Bot className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">
                How can I help you today?
              </h4>
              <p className="text-gray-500 mb-6">
                Ask me about your properties, leads, maintenance, or finances.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {quickActions.map((action) => (
                  <button
                    key={action}
                    onClick={() => sendMessage.mutate(action)}
                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700 transition"
                  >
                    {action}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-4 ${
                  message.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
                
                {message.suggestedReplies && message.suggestedReplies.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {message.suggestedReplies.map((reply, i) => (
                      <button
                        key={i}
                        onClick={() => handleSuggestedReply(reply)}
                        className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-full text-sm transition"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-lg p-4">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-4 border-t">
          <div className="flex space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything..."
              className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </form>
      </div>

      {/* Sidebar */}
      <div className="space-y-4">
        {/* Recent Conversations */}
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <h4 className="font-semibold text-gray-900 mb-3">Recent Topics</h4>
          <div className="space-y-2">
            {['Vacancy Report', 'Rent Optimization', 'Maintenance Issues', 'Lead Follow-up'].map((topic) => (
              <button
                key={topic}
                className="w-full text-left px-3 py-2 hover:bg-gray-50 rounded-lg text-sm text-gray-700 transition"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        {/* AI Capabilities */}
        <div className="bg-white rounded-xl shadow-sm border p-4">
          <h4 className="font-semibold text-gray-900 mb-3">I can help with</h4>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>Property analytics & insights</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>Lead scoring & recommendations</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>Rent optimization</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>Maintenance predictions</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>Financial forecasting</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================
// LEAD INTELLIGENCE TAB
// ============================================

const LeadIntelligenceTab: React.FC<{ propertyId: string | null }> = ({ propertyId }) => {
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  const { data: pipeline, isLoading } = useQuery({
    queryKey: ['lead-pipeline', propertyId, selectedTier],
    queryFn: () => api.get('/leasing-ai/leads/pipeline', { 
      params: { propertyId, tier: selectedTier } 
    }).then(r => r.data)
  });

  const scoreAllMutation = useMutation({
    mutationFn: () => api.post('/leasing-ai/leads/score-all', { propertyId }).then(r => r.data)
  });

  const tierConfig = {
    hot: { color: 'red', icon: Target, label: 'Hot' },
    warm: { color: 'orange', icon: TrendingUp, label: 'Warm' },
    nurture: { color: 'blue', icon: Users, label: 'Nurture' },
    cold: { color: 'gray', icon: Clock, label: 'Cold' }
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Lead Intelligence</h2>
          <p className="text-gray-500">AI-powered lead scoring and prioritization</p>
        </div>
        <button
          onClick={() => scoreAllMutation.mutate()}
          disabled={scoreAllMutation.isPending}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center space-x-2"
        >
          <RefreshCw className={`h-4 w-4 ${scoreAllMutation.isPending ? 'animate-spin' : ''}`} />
          <span>Re-score All Leads</span>
        </button>
      </div>

      {/* Tier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {Object.entries(tierConfig).map(([tier, config]) => {
          const count = pipeline?.pipeline?.[tier]?.length || 0;
          const isSelected = selectedTier === tier;
          return (
            <button
              key={tier}
              onClick={() => setSelectedTier(isSelected ? null : tier)}
              className={`p-4 rounded-xl border-2 transition ${
                isSelected 
                  ? `border-${config.color}-500 bg-${config.color}-50` 
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <config.icon className={`h-8 w-8 text-${config.color}-500`} />
                <span className={`text-3xl font-bold text-${config.color}-600`}>{count}</span>
              </div>
              <p className="text-sm text-gray-600 mt-2">{config.label} Leads</p>
            </button>
          );
        })}
      </div>

      {/* Lead Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center">
          <h3 className="font-semibold text-gray-900">
            {selectedTier ? `${tierConfig[selectedTier as keyof typeof tierConfig]?.label} Leads` : 'All Leads'}
          </h3>
          <div className="flex space-x-2">
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <Filter className="h-4 w-4 text-gray-500" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <Download className="h-4 w-4 text-gray-500" />
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Lead</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Property</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Score</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Last Activity</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : (
                Object.values(pipeline?.pipeline || {}).flat().slice(0, 20).map((lead: any) => (
                  <tr key={lead.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-medium text-gray-900">{lead.name || 'Unknown'}</div>
                        <div className="text-sm text-gray-500">{lead.email}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {lead.property_name}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                          lead.score >= 70 ? 'bg-red-500' :
                          lead.score >= 50 ? 'bg-orange-500' :
                          lead.score >= 30 ? 'bg-blue-500' : 'bg-gray-400'
                        }`}>
                          {lead.score || 0}
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          lead.score_tier === 'hot' ? 'bg-red-100 text-red-700' :
                          lead.score_tier === 'warm' ? 'bg-orange-100 text-orange-700' :
                          lead.score_tier === 'nurture' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {lead.score_tier || 'unscored'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {lead.last_interaction 
                        ? new Date(lead.last_interaction).toLocaleDateString()
                        : 'Never'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex space-x-2">
                        <button className="p-1 hover:bg-gray-100 rounded">
                          <Phone className="h-4 w-4 text-gray-500" />
                        </button>
                        <button className="p-1 hover:bg-gray-100 rounded">
                          <Mail className="h-4 w-4 text-gray-500" />
                        </button>
                        <button className="p-1 hover:bg-gray-100 rounded">
                          <Calendar className="h-4 w-4 text-gray-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================
// MARKET ANALYSIS TAB
// ============================================

const MarketAnalysisTab: React.FC<{ propertyId: string | null }> = ({ propertyId }) => {
  const { data: portfolioOverview, isLoading: overviewLoading } = useQuery({
    queryKey: ['market-portfolio-overview'],
    queryFn: () => api.get('/market/portfolio-overview').then(r => r.data),
    enabled: !propertyId
  });

  const { data: propertyAnalysis, isLoading: analysisLoading } = useQuery({
    queryKey: ['market-analysis', propertyId],
    queryFn: () => api.get(`/market/analysis/${propertyId}`).then(r => r.data),
    enabled: !!propertyId
  });

  const { data: benchmark } = useQuery({
    queryKey: ['market-benchmark', propertyId],
    queryFn: () => api.get(`/market/benchmark/${propertyId}`).then(r => r.data),
    enabled: !!propertyId
  });

  if (!propertyId) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Portfolio Market Overview</h2>
            <p className="text-gray-500">Select a property for detailed analysis</p>
          </div>
        </div>

        {overviewLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-gray-200 rounded-xl" />
            <div className="grid grid-cols-5 gap-4">
              {[1,2,3,4,5].map(i => <div key={i} className="h-24 bg-gray-200 rounded-xl" />)}
            </div>
          </div>
        ) : (
          <>
            {/* Position Distribution */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Object.entries(portfolioOverview?.market_positions || {}).map(([position, count]) => (
                <div key={position} className="bg-white rounded-xl shadow-sm border p-4 text-center">
                  <div className="text-3xl font-bold text-gray-900">{count as number}</div>
                  <div className="text-sm text-gray-500 capitalize">
                    {position.replace(/_/g, ' ')}
                  </div>
                </div>
              ))}
            </div>

            {/* Attention Needed */}
            {portfolioOverview?.attention_needed?.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
                <h3 className="font-semibold text-amber-800 mb-4 flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  Properties Needing Attention
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {portfolioOverview.attention_needed.map((p: any) => (
                    <div key={p.property_id} className="bg-white rounded-lg p-4">
                      <div className="font-medium text-gray-900">{p.property_name}</div>
                      <div className="text-sm text-amber-600 mt-1">{p.issue}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {analysisLoading ? (
        <div className="animate-pulse space-y-4">
          <div className="h-48 bg-gray-200 rounded-xl" />
          <div className="grid grid-cols-3 gap-4">
            {[1,2,3].map(i => <div key={i} className="h-32 bg-gray-200 rounded-xl" />)}
          </div>
        </div>
      ) : (
        <>
          {/* Market Position Card */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold">{propertyAnalysis?.property?.name}</h2>
                <p className="text-blue-100">{propertyAnalysis?.property?.address}</p>
              </div>
              <div className="text-right">
                <div className="text-sm text-blue-200">Market Position</div>
                <div className="text-2xl font-bold capitalize">
                  {propertyAnalysis?.market_positioning?.overall_position?.replace(/_/g, ' ')}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-6 mt-6">
              <div>
                <div className="text-sm text-blue-200">Your Avg Rent</div>
                <div className="text-2xl font-bold">
                  ${propertyAnalysis?.your_performance?.avg_rent?.toLocaleString()}
                </div>
                <div className="text-sm mt-1 flex items-center">
                  {propertyAnalysis?.market_positioning?.rent_vs_market?.percent >= 0 ? (
                    <><ArrowUpRight className="h-4 w-4" /> {propertyAnalysis?.market_positioning?.rent_vs_market?.percent}% above market</>
                  ) : (
                    <><ArrowDownRight className="h-4 w-4" /> {Math.abs(propertyAnalysis?.market_positioning?.rent_vs_market?.percent)}% below market</>
                  )}
                </div>
              </div>
              <div>
                <div className="text-sm text-blue-200">Your Occupancy</div>
                <div className="text-2xl font-bold">
                  {propertyAnalysis?.your_performance?.occupancy_rate}%
                </div>
                <div className="text-sm mt-1 flex items-center">
                  {propertyAnalysis?.market_positioning?.occupancy_vs_market?.difference >= 0 ? (
                    <><ArrowUpRight className="h-4 w-4" /> {propertyAnalysis?.market_positioning?.occupancy_vs_market?.difference}% above market</>
                  ) : (
                    <><ArrowDownRight className="h-4 w-4" /> {Math.abs(propertyAnalysis?.market_positioning?.occupancy_vs_market?.difference)}% below market</>
                  )}
                </div>
              </div>
              <div>
                <div className="text-sm text-blue-200">Price/SqFt</div>
                <div className="text-2xl font-bold">
                  ${propertyAnalysis?.your_performance?.avg_price_per_sqft}
                </div>
              </div>
            </div>
          </div>

          {/* Benchmark Scores */}
          {benchmark && (
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Benchmark Scores</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {['overall', 'occupancy', 'collections', 'maintenance', 'renewal'].map((metric) => (
                  <div key={metric} className="text-center">
                    <div className="relative w-20 h-20 mx-auto">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="40"
                          cy="40"
                          r="36"
                          fill="none"
                          stroke="#e5e7eb"
                          strokeWidth="8"
                        />
                        <circle
                          cx="40"
                          cy="40"
                          r="36"
                          fill="none"
                          stroke={benchmark.scores[metric]?.score >= 80 ? '#10b981' : benchmark.scores[metric]?.score >= 60 ? '#f59e0b' : '#ef4444'}
                          strokeWidth="8"
                          strokeDasharray={`${(benchmark.scores[metric]?.score || 0) * 2.26} 226`}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xl font-bold">{benchmark.scores[metric]?.score || benchmark.scores[metric]}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2 capitalize">{metric}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Recommendations</h3>
            <div className="space-y-4">
              {propertyAnalysis?.recommendations?.map((rec: any, i: number) => (
                <div key={i} className={`p-4 rounded-lg border-l-4 ${
                  rec.priority === 'high' ? 'border-red-500 bg-red-50' :
                  rec.priority === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                  'border-blue-500 bg-blue-50'
                }`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900">{rec.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{rec.description}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      rec.priority === 'high' ? 'bg-red-100 text-red-700' :
                      rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {rec.priority}
                    </span>
                  </div>
                  {rec.expected_impact && (
                    <p className="text-sm text-gray-500 mt-2">
                      Expected Impact: {rec.expected_impact}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// ============================================
// FORECASTING TAB
// ============================================

const ForecastingTab: React.FC<{ propertyId: string | null }> = ({ propertyId }) => {
  const [months, setMonths] = useState(12);

  const { data: forecast, isLoading } = useQuery({
    queryKey: ['forecast', propertyId, months],
    queryFn: () => propertyId 
      ? api.get(`/market/forecast/${propertyId}`, { params: { months } }).then(r => r.data)
      : api.get('/market/forecast/portfolio', { params: { months } }).then(r => r.data)
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {propertyId ? 'Property Forecast' : 'Portfolio Forecast'}
          </h2>
          <p className="text-gray-500">AI-powered financial projections</p>
        </div>
        <select
          value={months}
          onChange={(e) => setMonths(parseInt(e.target.value))}
          className="px-4 py-2 border rounded-lg"
        >
          <option value={6}>6 Months</option>
          <option value={12}>12 Months</option>
          <option value={24}>24 Months</option>
        </select>
      </div>

      {isLoading ? (
        <div className="animate-pulse space-y-4">
          <div className="grid grid-cols-3 gap-4">
            {[1,2,3].map(i => <div key={i} className="h-32 bg-gray-200 rounded-xl" />)}
          </div>
          <div className="h-64 bg-gray-200 rounded-xl" />
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="text-sm text-gray-500">Projected Revenue</div>
              <div className="text-3xl font-bold text-gray-900 mt-1">
                ${(propertyId ? forecast?.scenarios?.base?.summary?.total_revenue : forecast?.portfolio_forecast?.total_revenue)?.toLocaleString()}
              </div>
              <div className="text-sm text-gray-500 mt-2">{months} month total</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="text-sm text-gray-500">Projected NOI</div>
              <div className="text-3xl font-bold text-green-600 mt-1">
                ${(propertyId ? forecast?.scenarios?.base?.summary?.total_noi : forecast?.portfolio_forecast?.total_noi)?.toLocaleString()}
              </div>
              <div className="text-sm text-gray-500 mt-2">{months} month total</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="text-sm text-gray-500">Avg Occupancy</div>
              <div className="text-3xl font-bold text-indigo-600 mt-1">
                {propertyId ? forecast?.scenarios?.base?.summary?.avg_occupancy : forecast?.portfolio_forecast?.avg_occupancy?.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-500 mt-2">Projected average</div>
            </div>
          </div>

          {/* Scenario Comparison (Property only) */}
          {propertyId && forecast?.scenarios && (
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Scenario Comparison</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Metric</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Conservative</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-indigo-600">Base Case</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Optimistic</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    <tr>
                      <td className="px-4 py-3 text-sm text-gray-900">Total Revenue</td>
                      <td className="px-4 py-3 text-sm text-right text-gray-600">
                        ${forecast.scenarios.conservative?.summary?.total_revenue?.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-medium text-indigo-600">
                        ${forecast.scenarios.base?.summary?.total_revenue?.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-600">
                        ${forecast.scenarios.optimistic?.summary?.total_revenue?.toLocaleString()}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm text-gray-900">Total NOI</td>
                      <td className="px-4 py-3 text-sm text-right text-gray-600">
                        ${forecast.scenarios.conservative?.summary?.total_noi?.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-medium text-indigo-600">
                        ${forecast.scenarios.base?.summary?.total_noi?.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-600">
                        ${forecast.scenarios.optimistic?.summary?.total_noi?.toLocaleString()}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-sm text-gray-900">Avg Occupancy</td>
                      <td className="px-4 py-3 text-sm text-right text-gray-600">
                        {forecast.scenarios.conservative?.summary?.avg_occupancy}%
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-medium text-indigo-600">
                        {forecast.scenarios.base?.summary?.avg_occupancy}%
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-600">
                        {forecast.scenarios.optimistic?.summary?.avg_occupancy}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* AI Insights */}
          {forecast?.ai_insights && (
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Insights</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {forecast.ai_insights.map((insight: any, i: number) => (
                  <div key={i} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start">
                      <h4 className="font-medium text-gray-900">{insight.title}</h4>
                      <span className="text-lg font-bold text-indigo-600">{insight.metric}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">{insight.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// ============================================
// PROACTIVE MESSAGING TAB
// ============================================

const ProactiveMessagingTab: React.FC<{ propertyId: string | null }> = ({ propertyId }) => {
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const { data: history } = useQuery({
    queryKey: ['proactive-history', propertyId],
    queryFn: () => api.get('/leasing-ai/proactive/history', { 
      params: { propertyId, days: 30 } 
    }).then(r => r.data)
  });

  const sendBulkMutation = useMutation({
    mutationFn: (type: string) => api.post('/leasing-ai/proactive/bulk', {
      type,
      channel: 'email'
    }).then(r => r.data)
  });

  const messageTypes = [
    { id: 'payment_reminder', label: 'Payment Reminders', icon: DollarSign, color: 'green' },
    { id: 'late_payment', label: 'Late Payment Follow-up', icon: AlertTriangle, color: 'red' },
    { id: 'renewal_offer', label: 'Renewal Offers', icon: Calendar, color: 'blue' },
    { id: 'lead_nurture', label: 'Lead Nurturing', icon: Users, color: 'purple' },
    { id: 'maintenance_followup', label: 'Maintenance Follow-up', icon: Wrench, color: 'orange' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Proactive Messaging</h2>
          <p className="text-gray-500">AI-powered automated outreach</p>
        </div>
      </div>

      {/* Message Type Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {messageTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => setSelectedType(type.id)}
            className={`p-4 rounded-xl border-2 transition text-left ${
              selectedType === type.id 
                ? `border-${type.color}-500 bg-${type.color}-50` 
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <type.icon className={`h-6 w-6 text-${type.color}-500 mb-2`} />
            <div className="font-medium text-gray-900 text-sm">{type.label}</div>
            <div className="text-xs text-gray-500 mt-1">
              {history?.stats?.[type.id] || 0} sent (30d)
            </div>
          </button>
        ))}
      </div>

      {/* Send Campaign Panel */}
      {selectedType && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Send {messageTypes.find(t => t.id === selectedType)?.label}
          </h3>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => sendBulkMutation.mutate(selectedType)}
              disabled={sendBulkMutation.isPending}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center space-x-2"
            >
              {sendBulkMutation.isPending ? (
                <RefreshCw className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
              <span>Send to All Eligible</span>
            </button>
            <p className="text-sm text-gray-500">
              AI will personalize each message based on recipient context
            </p>
          </div>

          {sendBulkMutation.data && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-2 text-green-800">
                <CheckCircle className="h-5 w-5" />
                <span className="font-medium">Campaign Sent Successfully</span>
              </div>
              <div className="mt-2 text-sm text-green-700">
                Sent: {sendBulkMutation.data.results?.sent} | 
                Skipped: {sendBulkMutation.data.results?.skipped} | 
                Failed: {sendBulkMutation.data.results?.failed}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recent History */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="p-4 border-b">
          <h3 className="font-semibold text-gray-900">Recent Messages</h3>
        </div>
        <div className="divide-y">
          {history?.history?.slice(0, 10).map((msg: any) => (
            <div key={msg.id} className="p-4 hover:bg-gray-50">
              <div className="flex justify-between items-start">
                <div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    msg.type === 'payment_reminder' ? 'bg-green-100 text-green-700' :
                    msg.type === 'late_payment' ? 'bg-red-100 text-red-700' :
                    msg.type === 'renewal_offer' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {msg.type?.replace(/_/g, ' ')}
                  </span>
                  <p className="text-sm text-gray-900 mt-2">{msg.subject}</p>
                  <p className="text-sm text-gray-500">{msg.property_name}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">
                    {new Date(msg.sent_at).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-400">
                    via {msg.channel}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================
// HELPER COMPONENTS
// ============================================

const StatCard: React.FC<{
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ElementType;
  color: string;
}> = ({ title, value, subtitle, icon: Icon, color }) => (
  <div className="bg-white rounded-xl shadow-sm border p-6">
    <div className="flex items-center justify-between">
      <div className={`p-2 bg-${color}-100 rounded-lg`}>
        <Icon className={`h-5 w-5 text-${color}-600`} />
      </div>
    </div>
    <div className="mt-4">
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-sm text-gray-500">{title}</div>
      <div className="text-xs text-gray-400 mt-1">{subtitle}</div>
    </div>
  </div>
);

const InsightCard: React.FC<{ insight: any }> = ({ insight }) => {
  const severityColors = {
    high: 'border-red-500 bg-red-50',
    medium: 'border-yellow-500 bg-yellow-50',
    low: 'border-blue-500 bg-blue-50',
    positive: 'border-green-500 bg-green-50'
  };

  return (
    <div className={`p-4 rounded-lg border-l-4 ${severityColors[insight.severity as keyof typeof severityColors] || severityColors.low}`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-900">{insight.message}</p>
          {insight.recommendation && (
            <p className="text-xs text-gray-600 mt-1">{insight.recommendation}</p>
          )}
        </div>
        {insight.value && (
          <span className="text-sm font-bold text-gray-700">{insight.value}</span>
        )}
      </div>
    </div>
  );
};

const LeadTierBar: React.FC<{
  tier: string;
  count: number;
  total: number;
}> = ({ tier, count, total }) => {
  const colors = {
    hot: 'bg-red-500',
    warm: 'bg-orange-500',
    nurture: 'bg-blue-500',
    cold: 'bg-gray-400'
  };

  const percent = Math.round((count / total) * 100);

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="font-medium text-gray-700 capitalize">{tier}</span>
        <span className="text-gray-500">{count} ({percent}%)</span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${colors[tier as keyof typeof colors]} transition-all duration-500`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

export default AICommandCenter;
