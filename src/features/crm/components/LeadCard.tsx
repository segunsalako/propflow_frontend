// Lead Card Component for CRM Pipeline
// src/features/crm/components/LeadCard.tsx

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Phone,
  Mail,
  MessageSquare,
  Calendar,
  MoreVertical,
  Clock,
  Home,
  DollarSign,
  GripVertical
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { formatCurrency, formatPhone } from '../../../utils/formatters';

interface Lead {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  source: string;
  stage: string;
  score: number;
  property_name?: string;
  unit_type_preference?: string;
  budget_max?: number;
  move_in_date?: string;
  last_contacted_at?: string;
  created_at: string;
  tags?: string[];
}

interface LeadCardProps {
  lead: Lead;
  onClick: () => void;
  onQuickAction: (leadId: string, action: string) => void;
  selected: boolean;
  onSelect: (selected: boolean) => void;
  isDragging?: boolean;
}

export const LeadCard: React.FC<LeadCardProps> = ({
  lead,
  onClick,
  onQuickAction,
  selected,
  onSelect,
  isDragging
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging
  } = useSortable({ id: lead.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.5 : 1
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-500 text-white';
    if (score >= 60) return 'bg-blue-500 text-white';
    if (score >= 40) return 'bg-amber-500 text-white';
    return 'bg-gray-300 text-gray-600';
  };

  const getSourceIcon = (source: string) => {
    const icons: Record<string, string> = {
      zillow: '🏠',
      apartments_com: '🏢',
      website: '🌐',
      referral: '👥',
      walk_in: '🚶',
      facebook: '📘',
      google_ads: '🔍',
      phone: '📞'
    };
    return icons[source] || '📋';
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white rounded-lg border shadow-sm hover:shadow-md transition cursor-pointer ${
        selected ? 'ring-2 ring-violet-500 border-violet-500' : 'border-gray-200'
      } ${isDragging ? 'shadow-lg rotate-2' : ''}`}
      onClick={onClick}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute top-2 left-2 p-1 text-gray-300 hover:text-gray-500 cursor-grab"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical size={14} />
      </div>

      <div className="p-3">
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2 ml-5">
            <div className="w-8 h-8 bg-violet-100 rounded-full flex items-center justify-center">
              <span className="text-violet-600 font-medium text-sm">
                {lead.first_name[0]}{lead.last_name[0]}
              </span>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 text-sm">
                {lead.first_name} {lead.last_name}
              </h4>
              <p className="text-xs text-gray-500">{lead.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${getScoreColor(lead.score)}`}>
              {lead.score}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelect(!selected);
              }}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              <MoreVertical size={14} />
            </button>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-1.5 text-xs text-gray-600 mb-3">
          {lead.phone && (
            <div className="flex items-center gap-2">
              <Phone size={12} className="text-gray-400" />
              <span>{formatPhone(lead.phone)}</span>
            </div>
          )}
          {lead.unit_type_preference && (
            <div className="flex items-center gap-2">
              <Home size={12} className="text-gray-400" />
              <span>{lead.unit_type_preference}</span>
            </div>
          )}
          {lead.budget_max && (
            <div className="flex items-center gap-2">
              <DollarSign size={12} className="text-gray-400" />
              <span>Up to {formatCurrency(lead.budget_max)}/mo</span>
            </div>
          )}
          {lead.move_in_date && (
            <div className="flex items-center gap-2">
              <Calendar size={12} className="text-gray-400" />
              <span>Move-in: {new Date(lead.move_in_date).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        {/* Tags */}
        {lead.tags && lead.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {lead.tags.slice(0, 3).map((tag, i) => (
              <span
                key={i}
                className="px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
              >
                {tag}
              </span>
            ))}
            {lead.tags.length > 3 && (
              <span className="px-1.5 py-0.5 text-gray-400 text-xs">
                +{lead.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <span>{getSourceIcon(lead.source)}</span>
            <Clock size={12} />
            <span>
              {lead.last_contacted_at
                ? formatDistanceToNow(new Date(lead.last_contacted_at), { addSuffix: true })
                : formatDistanceToNow(new Date(lead.created_at), { addSuffix: true })}
            </span>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => onQuickAction(lead.id, 'call')}
              className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition"
              title="Call"
            >
              <Phone size={14} />
            </button>
            <button
              onClick={() => onQuickAction(lead.id, 'email')}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition"
              title="Email"
            >
              <Mail size={14} />
            </button>
            <button
              onClick={() => onQuickAction(lead.id, 'sms')}
              className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded transition"
              title="SMS"
            >
              <MessageSquare size={14} />
            </button>
            <button
              onClick={() => onQuickAction(lead.id, 'tour')}
              className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded transition"
              title="Schedule Tour"
            >
              <Calendar size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadCard;
