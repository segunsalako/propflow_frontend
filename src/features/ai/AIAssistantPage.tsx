// AI Command Center - Advanced AI Features
// frontend/src/features/ai/AIAssistantPage.tsx

import { useState, useEffect, useRef } from 'react';
import { PageHeader } from '../../components/layout/Layout';
import { Card, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { formatCurrency, formatDate, formatPercent } from '../../lib/utils';
import  api  from '../../api/client';

interface AIInsight {
  type: string;
  severity: 'high' | 'medium' | 'low' | 'positive';
  title: string;
  description: string;
  recommendations: string[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestions?: string[];
  actionItems?: string[];
}

interface RentOptimization {
  unit: { unit_number: string; property: string; current_rent: number };
  recommendation: { suggested_rent: number; difference: number; confidence_score: number };
  annual_impact: { additional_revenue: number };
}

interface ChurnPrediction {
  tenant: { name: string };
  lease: { property: string; unit: string; rent: number; days_remaining: number };
  churn_prediction: { probability: number; risk_level: string; factors: any[] };
  retention: { recommendations: string[]; estimated_cost_if_churned: number };
}

export function AIAssistantPage() {
  const [activeTab, setActiveTab] = useState('assistant');
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [summary, setSummary] = useState<string>('');
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [rentOptimizations, setRentOptimizations] = useState<RentOptimization[]>([]);
  const [churnReport, setChurnReport] = useState<any>(null);
  const [maintenancePredictions, setMaintenancePredictions] = useState<any>(null);
  const [anomalies, setAnomalies] = useState<any>(null);
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadInitialData = async () => {
    try {
      setLoading(l => ({ ...l, insights: true, summary: true }));
      
      const [insightsRes, summaryRes, recsRes] = await Promise.all([
        api.get('/ai/insights'),
        api.get('/ai/summary'),
        api.get('/ai/recommendations')
      ]);

      setInsights(insightsRes.data.insights || []);
      setSummary(summaryRes.data.summary || '');
      setRecommendations(recsRes.data.recommendations || []);

      // Add welcome message
      if (messages.length === 0) {
        setMessages([{
          id: '1',
          role: 'assistant',
          content: `Hello! I'm your PropFlow AI assistant. I can help you with:\n\n• **Portfolio Analysis** - Ask about occupancy, revenue, trends\n• **Rent Optimization** - Get pricing recommendations\n• **Tenant Intelligence** - Churn prediction, risk scoring\n• **Maintenance Forecasting** - Predict upcoming issues\n• **Generate Communications** - Draft emails, notices, renewals\n\nWhat would you like to know about your portfolio?`,
          timestamp: new Date().toISOString(),
          suggestions: [
            'What is my current occupancy rate?',
            'Show me high-risk tenants',
            'Which units are underpriced?',
            'Generate renewal offers'
          ]
        }]);
      }
    } catch (error) {
      console.error('Failed to load AI data:', error);
    } finally {
      setLoading(l => ({ ...l, insights: false, summary: false }));
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isTyping) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await api.post('/ai/chat', {
        message: inputMessage,
        conversationHistory: messages.slice(-10).map(m => ({
          role: m.role,
          content: m.content
        }))
      });

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.data.message,
        timestamp: new Date().toISOString(),
        suggestions: response.data.suggestedQueries,
        actionItems: response.data.actionItems
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const loadRentOptimizations = async () => {
    setLoading(l => ({ ...l, rent: true }));
    try {
      const response = await api.get('/ai/rent/optimize-all');
      setRentOptimizations(response.data.underpriced_units || []);
    } catch (error) {
      console.error('Failed to load rent optimizations:', error);
    } finally {
      setLoading(l => ({ ...l, rent: false }));
    }
  };

  const loadChurnReport = async () => {
    setLoading(l => ({ ...l, churn: true }));
    try {
      const response = await api.get('/ai/tenant/churn-report');
      setChurnReport(response.data);
    } catch (error) {
      console.error('Failed to load churn report:', error);
    } finally {
      setLoading(l => ({ ...l, churn: false }));
    }
  };

  const loadMaintenancePredictions = async () => {
    setLoading(l => ({ ...l, maintenance: true }));
    try {
      const response = await api.get('/ai/maintenance/predict-all');
      setMaintenancePredictions(response.data);
    } catch (error) {
      console.error('Failed to load maintenance predictions:', error);
    } finally {
      setLoading(l => ({ ...l, maintenance: false }));
    }
  };

  const loadAnomalies = async () => {
    setLoading(l => ({ ...l, anomalies: true }));
    try {
      const response = await api.get('/ai/anomalies');
      setAnomalies(response.data);
    } catch (error) {
      console.error('Failed to load anomalies:', error);
    } finally {
      setLoading(l => ({ ...l, anomalies: false }));
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'positive': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputMessage(suggestion);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Command Center"
        description="Intelligent insights and automation powered by AI"
      />

      {/* Executive Summary Card */}
      {summary && (
        <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
          <div className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-2xl">
                🤖
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-2">Executive Summary</h3>
                <p className="text-blue-100">{summary}</p>
              </div>
            </div>
          </div>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabList>
          <Tab value="assistant">💬 AI Assistant</Tab>
          <Tab value="insights">💡 Insights</Tab>
          <Tab value="rent">💰 Rent Optimization</Tab>
          <Tab value="churn">👥 Churn Prediction</Tab>
          <Tab value="maintenance">🔧 Maintenance AI</Tab>
          <Tab value="anomalies">🔍 Anomaly Detection</Tab>
        </TabList>

        {/* AI Assistant Tab */}
        <TabPanel value="assistant">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chat Interface */}
            <div className="lg:col-span-2">
              <Card className="h-[600px] flex flex-col">
                <CardHeader>
                  <h3 className="font-semibold">PropFlow AI Assistant</h3>
                  <p className="text-sm text-gray-500">Ask anything about your portfolio</p>
                </CardHeader>
                
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg p-4 ${
                          msg.role === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        <div className="whitespace-pre-wrap text-sm" 
                             dangerouslySetInnerHTML={{ 
                               __html: msg.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') 
                             }} 
                        />
                        
                        {msg.suggestions && msg.suggestions.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                            <p className="text-xs text-gray-500 font-medium">Suggested questions:</p>
                            <div className="flex flex-wrap gap-2">
                              {msg.suggestions.map((s, i) => (
                                <button
                                  key={i}
                                  onClick={() => handleSuggestionClick(s)}
                                  className="text-xs bg-white border rounded-full px-3 py-1 hover:bg-gray-50 text-gray-700"
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {msg.actionItems && msg.actionItems.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <p className="text-xs text-gray-500 font-medium mb-2">Action Items:</p>
                            <ul className="text-xs space-y-1">
                              {msg.actionItems.map((item, i) => (
                                <li key={i} className="flex items-center gap-2">
                                  <span className="text-green-500">✓</span> {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 rounded-lg p-4">
                        <div className="flex gap-1">
                          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <Input
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder="Ask about your portfolio..."
                      onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                      className="flex-1"
                    />
                    <Button onClick={sendMessage} disabled={isTyping}>
                      Send
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Quick Actions & Recommendations */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <h3 className="font-semibold">🎯 AI Recommendations</h3>
                </CardHeader>
                <div className="p-4 space-y-3">
                  {recommendations.map((rec, i) => (
                    <div key={i} className={`p-3 rounded-lg border ${getSeverityColor(rec.priority === 'high' ? 'high' : 'medium')}`}>
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-sm">{rec.title}</p>
                          <p className="text-xs mt-1 opacity-80">{rec.action}</p>
                        </div>
                        <Badge variant={rec.priority === 'high' ? 'error' : 'warning'}>
                          {rec.priority}
                        </Badge>
                      </div>
                      {rec.impact && (
                        <p className="text-xs mt-2 font-medium">{rec.impact}</p>
                      )}
                    </div>
                  ))}
                  {recommendations.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-4">
                      No recommendations at this time 🎉
                    </p>
                  )}
                </div>
              </Card>

              <Card>
                <CardHeader>
                  <h3 className="font-semibold">⚡ Quick Actions</h3>
                </CardHeader>
                <div className="p-4 space-y-2">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => handleSuggestionClick('Generate renewal offers for expiring leases')}
                  >
                    📝 Generate Renewal Offers
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => handleSuggestionClick('Show me rent optimization opportunities')}
                  >
                    💰 Optimize Rents
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => handleSuggestionClick('Which tenants are at risk of leaving?')}
                  >
                    👥 Check Churn Risk
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => handleSuggestionClick('Predict maintenance needs for next month')}
                  >
                    🔧 Forecast Maintenance
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </TabPanel>

        {/* Insights Tab */}
        <TabPanel value="insights">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {insights.map((insight, i) => (
              <Card key={i} className={`border ${getSeverityColor(insight.severity)}`}>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant={
                      insight.severity === 'high' ? 'error' : 
                      insight.severity === 'positive' ? 'success' : 'warning'
                    }>
                      {insight.severity === 'positive' ? '✓ Positive' : insight.severity.toUpperCase()}
                    </Badge>
                    <span className="text-xl">
                      {insight.type === 'occupancy' && '🏢'}
                      {insight.type === 'collections' && '💳'}
                      {insight.type === 'renewals' && '📄'}
                      {insight.type === 'maintenance' && '🔧'}
                      {insight.type === 'positive' && '🎉'}
                    </span>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{insight.title}</h3>
                  <p className="text-sm text-gray-600 mb-4">{insight.description}</p>
                  
                  {insight.recommendations?.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-gray-500">Recommendations:</p>
                      {insight.recommendations.map((rec, j) => (
                        <div key={j} className="flex items-start gap-2 text-sm">
                          <span className="text-blue-500">→</span>
                          <span>{rec}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            ))}
            {insights.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-500">
                <span className="text-4xl mb-4 block">🎉</span>
                <p>No critical insights at this time. Your portfolio is performing well!</p>
              </div>
            )}
          </div>
        </TabPanel>

        {/* Rent Optimization Tab */}
        <TabPanel value="rent">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <div>
                <h3 className="font-semibold">💰 Rent Optimization Analysis</h3>
                <p className="text-sm text-gray-500">AI-powered rent recommendations based on market data</p>
              </div>
              <Button onClick={loadRentOptimizations} disabled={loading.rent}>
                {loading.rent ? 'Analyzing...' : 'Run Analysis'}
              </Button>
            </CardHeader>
            <div className="p-4">
              {rentOptimizations.length > 0 ? (
                <>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                    <p className="text-green-800 font-medium">
                      💡 Total Annual Opportunity: {formatCurrency(
                        rentOptimizations.reduce((sum, r) => sum + r.annual_impact.additional_revenue, 0)
                      )}
                    </p>
                    <p className="text-green-600 text-sm mt-1">
                      {rentOptimizations.length} units identified as underpriced
                    </p>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-medium">Unit</th>
                          <th className="px-4 py-3 text-left text-sm font-medium">Property</th>
                          <th className="px-4 py-3 text-right text-sm font-medium">Current Rent</th>
                          <th className="px-4 py-3 text-right text-sm font-medium">Suggested Rent</th>
                          <th className="px-4 py-3 text-right text-sm font-medium">Difference</th>
                          <th className="px-4 py-3 text-right text-sm font-medium">Annual Impact</th>
                          <th className="px-4 py-3 text-center text-sm font-medium">Confidence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {rentOptimizations.map((opt, i) => (
                          <tr key={i} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-medium">{opt.unit.unit_number}</td>
                            <td className="px-4 py-3 text-sm">{opt.unit.property}</td>
                            <td className="px-4 py-3 text-sm text-right">{formatCurrency(opt.unit.current_rent)}</td>
                            <td className="px-4 py-3 text-sm text-right font-medium text-green-600">
                              {formatCurrency(opt.recommendation.suggested_rent)}
                            </td>
                            <td className="px-4 py-3 text-sm text-right text-green-600">
                              +{formatCurrency(opt.recommendation.difference)}
                            </td>
                            <td className="px-4 py-3 text-sm text-right font-medium">
                              {formatCurrency(opt.annual_impact.additional_revenue)}/yr
                            </td>
                            <td className="px-4 py-3 text-center">
                              <Badge variant={opt.recommendation.confidence_score >= 80 ? 'success' : 'warning'}>
                                {opt.recommendation.confidence_score}%
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <span className="text-4xl mb-4 block">💰</span>
                  <p className="mb-4">Click "Run Analysis" to identify rent optimization opportunities</p>
                  <p className="text-sm">AI will analyze market data and your portfolio to find underpriced units</p>
                </div>
              )}
            </div>
          </Card>
        </TabPanel>

        {/* Churn Prediction Tab */}
        <TabPanel value="churn">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <div>
                <h3 className="font-semibold">👥 Tenant Churn Prediction</h3>
                <p className="text-sm text-gray-500">Identify at-risk tenants before they leave</p>
              </div>
              <Button onClick={loadChurnReport} disabled={loading.churn}>
                {loading.churn ? 'Analyzing...' : 'Run Analysis'}
              </Button>
            </CardHeader>
            <div className="p-4">
              {churnReport ? (
                <>
                  <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-red-600">{churnReport.summary.high_risk}</p>
                      <p className="text-sm text-red-800">High Risk</p>
                    </div>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-yellow-600">{churnReport.summary.medium_risk}</p>
                      <p className="text-sm text-yellow-800">Medium Risk</p>
                    </div>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-green-600">{churnReport.summary.low_risk}</p>
                      <p className="text-sm text-green-800">Low Risk</p>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-gray-600">
                        {formatCurrency(churnReport.summary.total_at_risk_annual_revenue)}
                      </p>
                      <p className="text-sm text-gray-800">At-Risk Revenue</p>
                    </div>
                  </div>

                  <h4 className="font-medium mb-4">High Risk Tenants</h4>
                  <div className="space-y-4">
                    {churnReport.high_risk_tenants?.slice(0, 10).map((prediction: ChurnPrediction, i: number) => (
                      <div key={i} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h5 className="font-medium">{prediction.tenant.name}</h5>
                            <p className="text-sm text-gray-500">
                              {prediction.lease.property} - Unit {prediction.lease.unit}
                            </p>
                          </div>
                          <Badge variant="error">
                            {prediction.churn_prediction.probability}% Risk
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                          <div>
                            <p className="text-gray-500">Monthly Rent</p>
                            <p className="font-medium">{formatCurrency(prediction.lease.rent)}</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Days Remaining</p>
                            <p className="font-medium">{prediction.lease.days_remaining}</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Cost if Churned</p>
                            <p className="font-medium text-red-600">
                              {formatCurrency(prediction.retention.estimated_cost_if_churned)}
                            </p>
                          </div>
                        </div>

                        <div className="bg-gray-50 rounded p-3">
                          <p className="text-xs font-medium text-gray-500 mb-2">Risk Factors:</p>
                          <div className="flex flex-wrap gap-2">
                            {prediction.churn_prediction.factors.map((f: any, j: number) => (
                              <Badge key={j} variant={f.impact === 'high' ? 'error' : f.impact === 'positive' ? 'success' : 'warning'}>
                                {f.name}: {f.value}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <span className="text-4xl mb-4 block">👥</span>
                  <p className="mb-4">Click "Run Analysis" to identify at-risk tenants</p>
                  <p className="text-sm">AI analyzes payment history, lease expiration, maintenance requests, and more</p>
                </div>
              )}
            </div>
          </Card>
        </TabPanel>

        {/* Maintenance AI Tab */}
        <TabPanel value="maintenance">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <div>
                <h3 className="font-semibold">🔧 Predictive Maintenance</h3>
                <p className="text-sm text-gray-500">Forecast upcoming maintenance needs</p>
              </div>
              <Button onClick={loadMaintenancePredictions} disabled={loading.maintenance}>
                {loading.maintenance ? 'Analyzing...' : 'Run Analysis'}
              </Button>
            </CardHeader>
            <div className="p-4">
              {maintenancePredictions ? (
                <>
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-blue-600">
                        {maintenancePredictions.summary.total_predicted_issues_30d}
                      </p>
                      <p className="text-sm text-blue-800">Predicted Issues (30 days)</p>
                    </div>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-green-600">
                        {formatCurrency(maintenancePredictions.summary.total_estimated_cost_30d)}
                      </p>
                      <p className="text-sm text-green-800">Estimated Cost</p>
                    </div>
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-orange-600">
                        {maintenancePredictions.summary.at_risk_equipment_count}
                      </p>
                      <p className="text-sm text-orange-800">At-Risk Equipment</p>
                    </div>
                  </div>

                  {maintenancePredictions.all_at_risk_equipment?.length > 0 && (
                    <>
                      <h4 className="font-medium mb-4">⚠️ Equipment Nearing End of Life</h4>
                      <div className="overflow-x-auto mb-6">
                        <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-3 text-left text-sm font-medium">Equipment</th>
                              <th className="px-4 py-3 text-left text-sm font-medium">Property/Unit</th>
                              <th className="px-4 py-3 text-center text-sm font-medium">Age</th>
                              <th className="px-4 py-3 text-center text-sm font-medium">Life Remaining</th>
                              <th className="px-4 py-3 text-right text-sm font-medium">Replacement Cost</th>
                              <th className="px-4 py-3 text-left text-sm font-medium">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            {maintenancePredictions.all_at_risk_equipment.map((eq: any, i: number) => (
                              <tr key={i} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm font-medium capitalize">{eq.type}</td>
                                <td className="px-4 py-3 text-sm">{eq.property} - {eq.unit}</td>
                                <td className="px-4 py-3 text-sm text-center">{eq.age_years} years</td>
                                <td className="px-4 py-3 text-center">
                                  <Badge variant={parseInt(eq.life_remaining) < 10 ? 'error' : 'warning'}>
                                    {eq.life_remaining}
                                  </Badge>
                                </td>
                                <td className="px-4 py-3 text-sm text-right">{formatCurrency(eq.replacement_cost)}</td>
                                <td className="px-4 py-3 text-sm">{eq.recommended_action}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}

                  <h4 className="font-medium mb-4">Predictions by Property</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {maintenancePredictions.by_property?.map((prop: any, i: number) => (
                      <div key={i} className="border rounded-lg p-4">
                        <h5 className="font-medium mb-2">{prop.property}</h5>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Predicted Issues:</span>
                          <span className="font-medium">{prop.predicted_issues}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Estimated Cost:</span>
                          <span className="font-medium">{formatCurrency(prop.estimated_cost)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <span className="text-4xl mb-4 block">🔧</span>
                  <p className="mb-4">Click "Run Analysis" to forecast maintenance needs</p>
                  <p className="text-sm">AI analyzes historical work orders and equipment age to predict issues</p>
                </div>
              )}
            </div>
          </Card>
        </TabPanel>

        {/* Anomaly Detection Tab */}
        <TabPanel value="anomalies">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <div>
                <h3 className="font-semibold">🔍 Financial Anomaly Detection</h3>
                <p className="text-sm text-gray-500">Identify unusual patterns and potential issues</p>
              </div>
              <Button onClick={loadAnomalies} disabled={loading.anomalies}>
                {loading.anomalies ? 'Scanning...' : 'Run Scan'}
              </Button>
            </CardHeader>
            <div className="p-4">
              {anomalies ? (
                <>
                  <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="bg-gray-50 border rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-gray-600">{anomalies.anomalies_found}</p>
                      <p className="text-sm text-gray-800">Total Found</p>
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-red-600">{anomalies.summary.high}</p>
                      <p className="text-sm text-red-800">High Severity</p>
                    </div>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-yellow-600">{anomalies.summary.medium}</p>
                      <p className="text-sm text-yellow-800">Medium Severity</p>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                      <p className="text-3xl font-bold text-blue-600">{anomalies.summary.low}</p>
                      <p className="text-sm text-blue-800">Low Severity</p>
                    </div>
                  </div>

                  {anomalies.anomalies?.length > 0 ? (
                    <div className="space-y-4">
                      {anomalies.anomalies.map((anomaly: any, i: number) => (
                        <div key={i} className={`border rounded-lg p-4 ${getSeverityColor(anomaly.severity)}`}>
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-lg">
                                {anomaly.type === 'unusual_payment' && '💳'}
                                {anomaly.type === 'expense_spike' && '📈'}
                                {anomaly.type === 'potential_duplicate' && '📋'}
                              </span>
                              <span className="font-medium capitalize">
                                {anomaly.type.replace(/_/g, ' ')}
                              </span>
                            </div>
                            <Badge variant={
                              anomaly.severity === 'high' ? 'error' : 
                              anomaly.severity === 'medium' ? 'warning' : 'default'
                            }>
                              {anomaly.severity}
                            </Badge>
                          </div>
                          <p className="text-sm mb-2">{anomaly.description}</p>
                          {anomaly.entity && (
                            <p className="text-xs text-gray-500">Property: {anomaly.entity}</p>
                          )}
                          <p className="text-sm font-medium mt-2">💡 {anomaly.recommendation}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <span className="text-4xl mb-4 block">✅</span>
                      <p>No anomalies detected. Your financials look healthy!</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <span className="text-4xl mb-4 block">🔍</span>
                  <p className="mb-4">Click "Run Scan" to detect financial anomalies</p>
                  <p className="text-sm">AI scans for unusual payments, expense spikes, and potential duplicates</p>
                </div>
              )}
            </div>
          </Card>
        </TabPanel>
      </Tabs>
    </div>
  );
}

export default AIAssistantPage;
