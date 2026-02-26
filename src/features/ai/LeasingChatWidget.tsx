// Public Leasing Chatbot Widget
// Can be embedded on property websites
// frontend/src/features/ai/LeasingChatWidget.tsx

import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Minimize2, Maximize2, Bot, User, Calendar, Home, DollarSign, Phone } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestedReplies?: string[];
  availableUnits?: any[];
  requiresHumanHandoff?: boolean;
}

interface LeasingChatWidgetProps {
  propertyId: string;
  propertyName?: string;
  primaryColor?: string;
  position?: 'bottom-right' | 'bottom-left';
  initialMessage?: string;
}

const LeasingChatWidget: React.FC<LeasingChatWidgetProps> = ({
  propertyId,
  propertyName = 'Our Community',
  primaryColor = '#4F46E5',
  position = 'bottom-right',
  initialMessage
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [userInfo, setUserInfo] = useState({ name: '', email: '', phone: '' });
  const [showContactForm, setShowContactForm] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Position classes
  const positionClasses = position === 'bottom-right' 
    ? 'right-4 bottom-4' 
    : 'left-4 bottom-4';

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Send initial greeting
      const greeting: Message = {
        id: 'greeting',
        role: 'assistant',
        content: initialMessage || `Hi! 👋 Welcome to ${propertyName}. I'm your AI leasing assistant. How can I help you today?`,
        timestamp: new Date(),
        suggestedReplies: [
          'Show available units',
          'What are your prices?',
          'Schedule a tour',
          'Tell me about amenities'
        ]
      };
      setMessages([greeting]);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (messageText: string) => {
    if (!messageText.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: messageText,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/v1/leasing-ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText,
          propertyId,
          channel: 'web_chat',
          senderId: sessionId,
          metadata: {
            name: userInfo.name,
            email: userInfo.email,
            phone: userInfo.phone
          }
        })
      });

      const data = await response.json();

      const assistantMessage: Message = {
        id: `msg_${Date.now()}`,
        role: 'assistant',
        content: data.text,
        timestamp: new Date(),
        suggestedReplies: data.suggestedReplies,
        availableUnits: data.availableUnits,
        requiresHumanHandoff: data.requiresHumanHandoff
      };
      setMessages(prev => [...prev, assistantMessage]);

      // If human handoff required, show contact form
      if (data.requiresHumanHandoff && !userInfo.email) {
        setShowContactForm(true);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: `msg_${Date.now()}`,
        role: 'assistant',
        content: "I'm sorry, I'm having trouble right now. Please call our office for immediate assistance.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleSuggestedReply = (reply: string) => {
    sendMessage(reply);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowContactForm(false);
    sendMessage(`My name is ${userInfo.name} and you can reach me at ${userInfo.email}${userInfo.phone ? ` or ${userInfo.phone}` : ''}`);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed ${positionClasses} z-50 p-4 rounded-full shadow-lg transition-transform hover:scale-110`}
        style={{ backgroundColor: primaryColor }}
        aria-label="Open chat"
      >
        <MessageSquare className="h-6 w-6 text-white" />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
      </button>
    );
  }

  return (
    <div 
      className={`fixed ${positionClasses} z-50 flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden transition-all duration-300`}
      style={{ 
        width: isMinimized ? '320px' : '380px', 
        height: isMinimized ? '60px' : '600px',
        maxHeight: '80vh'
      }}
    >
      {/* Header */}
      <div 
        className="flex items-center justify-between p-4 text-white"
        style={{ backgroundColor: primaryColor }}
      >
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-white/20 rounded-full">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold">{propertyName}</h3>
            <p className="text-xs text-white/80">AI Leasing Assistant</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 hover:bg-white/20 rounded"
          >
            {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
          </button>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-white/20 rounded"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start space-x-2 max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div 
                    className={`p-2 rounded-full ${message.role === 'user' ? 'bg-gray-200' : ''}`}
                    style={{ backgroundColor: message.role === 'assistant' ? primaryColor + '20' : undefined }}
                  >
                    {message.role === 'user' ? (
                      <User className="h-4 w-4 text-gray-600" />
                    ) : (
                      <Bot className="h-4 w-4" style={{ color: primaryColor }} />
                    )}
                  </div>
                  <div className="space-y-2">
                    <div
                      className={`rounded-2xl p-3 ${
                        message.role === 'user'
                          ? 'bg-gray-800 text-white rounded-br-md'
                          : 'bg-white shadow-sm rounded-bl-md'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>

                    {/* Available Units */}
                    {message.availableUnits && message.availableUnits.length > 0 && (
                      <div className="space-y-2">
                        {message.availableUnits.map((unit: any) => (
                          <div key={unit.id} className="bg-white rounded-lg p-3 shadow-sm border">
                            <div className="flex justify-between items-center">
                              <div>
                                <p className="font-medium text-gray-900">
                                  {unit.bedrooms} BR / {unit.bathrooms} BA
                                </p>
                                <p className="text-xs text-gray-500">
                                  {unit.square_feet} sq ft • Unit {unit.unit_number}
                                </p>
                              </div>
                              <p className="text-lg font-bold" style={{ color: primaryColor }}>
                                ${unit.market_rent?.toLocaleString()}/mo
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Suggested Replies */}
                    {message.suggestedReplies && message.suggestedReplies.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {message.suggestedReplies.map((reply, i) => (
                          <button
                            key={i}
                            onClick={() => handleSuggestedReply(reply)}
                            className="px-3 py-1.5 text-xs rounded-full border hover:bg-gray-100 transition"
                            style={{ borderColor: primaryColor, color: primaryColor }}
                          >
                            {reply}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="flex items-center space-x-2">
                  <div className="p-2 rounded-full" style={{ backgroundColor: primaryColor + '20' }}>
                    <Bot className="h-4 w-4" style={{ color: primaryColor }} />
                  </div>
                  <div className="bg-white rounded-2xl p-3 shadow-sm rounded-bl-md">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Contact Form */}
          {showContactForm && (
            <div className="p-4 bg-blue-50 border-t">
              <p className="text-sm text-blue-800 mb-3">
                Our team would love to help! Please share your contact info:
              </p>
              <form onSubmit={handleContactSubmit} className="space-y-2">
                <input
                  type="text"
                  placeholder="Your name"
                  value={userInfo.name}
                  onChange={(e) => setUserInfo(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2"
                  style={{ '--tw-ring-color': primaryColor } as any}
                  required
                />
                <input
                  type="email"
                  placeholder="Email address"
                  value={userInfo.email}
                  onChange={(e) => setUserInfo(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2"
                  style={{ '--tw-ring-color': primaryColor } as any}
                  required
                />
                <input
                  type="tel"
                  placeholder="Phone (optional)"
                  value={userInfo.phone}
                  onChange={(e) => setUserInfo(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2"
                  style={{ '--tw-ring-color': primaryColor } as any}
                />
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowContactForm(false)}
                    className="flex-1 px-3 py-2 text-sm border rounded-lg hover:bg-gray-100"
                  >
                    Skip
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-3 py-2 text-sm text-white rounded-lg"
                    style={{ backgroundColor: primaryColor }}
                  >
                    Submit
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-4 border-t bg-white">
            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 text-sm"
                style={{ '--tw-ring-color': primaryColor } as any}
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="p-2 rounded-full text-white disabled:opacity-50 transition"
                style={{ backgroundColor: primaryColor }}
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
            <div className="flex justify-center mt-2 space-x-4">
              <button
                type="button"
                onClick={() => handleSuggestedReply('Schedule a tour')}
                className="flex items-center space-x-1 text-xs text-gray-500 hover:text-gray-700"
              >
                <Calendar className="h-3 w-3" />
                <span>Tour</span>
              </button>
              <button
                type="button"
                onClick={() => handleSuggestedReply('Show available units')}
                className="flex items-center space-x-1 text-xs text-gray-500 hover:text-gray-700"
              >
                <Home className="h-3 w-3" />
                <span>Units</span>
              </button>
              <button
                type="button"
                onClick={() => handleSuggestedReply('What are your prices?')}
                className="flex items-center space-x-1 text-xs text-gray-500 hover:text-gray-700"
              >
                <DollarSign className="h-3 w-3" />
                <span>Pricing</span>
              </button>
              <button
                type="button"
                onClick={() => handleSuggestedReply('I want to talk to someone')}
                className="flex items-center space-x-1 text-xs text-gray-500 hover:text-gray-700"
              >
                <Phone className="h-3 w-3" />
                <span>Call</span>
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
};

// Embed script for external websites
export const getChatWidgetEmbedScript = (propertyId: string, options: any = {}) => `
<script>
(function() {
  var script = document.createElement('script');
  script.src = '${options.baseUrl || 'https://app.propflow.io'}/chat-widget.js';
  script.async = true;
  script.onload = function() {
    window.PropFlowChat.init({
      propertyId: '${propertyId}',
      primaryColor: '${options.primaryColor || '#4F46E5'}',
      position: '${options.position || 'bottom-right'}',
      propertyName: '${options.propertyName || 'Our Community'}'
    });
  };
  document.body.appendChild(script);
})();
</script>
`;

export default LeasingChatWidget;
