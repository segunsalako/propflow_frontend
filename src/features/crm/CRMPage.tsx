// CRM Page - Full Lead Management Interface
// src/features/crm/CRMPage.tsx

import React, { useState, useEffect, useCallback } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { format, formatDistanceToNow } from 'date-fns';
import {
  Phone, Mail, MessageSquare, Calendar, User, Building, DollarSign,
  Clock, MapPin, Star, ChevronRight, Plus, Search, Filter, MoreHorizontal,
  ArrowUp, ArrowDown, Check, X, Edit, Trash2, Eye, Send, Video
} from 'lucide-react';
import { api } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger
} from '@/components/ui/sheet';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

// Types
interface Lead {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  source: string;
  stage: string;
  score: number;
  property_interest: string;
  unit_type: string;
  budget_min: number;
  budget_max: number;
  move_in_date: string;
  assigned_to: string;
  assigned_agent_name: string;
  last_contacted_at: string;
  created_at: string;
  tags: string[];
}

interface PipelineStage {
  id: string;
  name: string;
  leads: Lead[];
  count: number;
}

// Stage Configuration
const STAGES = [
  { id: 'new', name: 'New Inquiries', color: 'bg-blue-500' },
  { id: 'contacted', name: 'Contacted', color: 'bg-purple-500' },
  { id: 'tour_scheduled', name: 'Tour Scheduled', color: 'bg-amber-500' },
  { id: 'tour_completed', name: 'Tour Completed', color: 'bg-cyan-500' },
  { id: 'application', name: 'Application', color: 'bg-pink-500' },
  { id: 'approved', name: 'Approved', color: 'bg-emerald-500' },
];

// Lead Card Component
const LeadCard: React.FC<{
  lead: Lead;
  index: number;
  onClick: () => void;
}> = ({ lead, index, onClick }) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-100 text-emerald-700';
    if (score >= 60) return 'bg-blue-100 text-blue-700';
    if (score >= 40) return 'bg-amber-100 text-amber-700';
    return 'bg-gray-100 text-gray-700';
  };

  return (
    <Draggable draggableId={lead.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={cn(
            "bg-white rounded-lg border p-3 mb-2 cursor-pointer hover:shadow-md transition-shadow",
            snapshot.isDragging && "shadow-lg ring-2 ring-indigo-500"
          )}
          onClick={onClick}
        >
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-indigo-100 text-indigo-700 text-xs">
                  {lead.first_name[0]}{lead.last_name[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-sm">{lead.first_name} {lead.last_name}</p>
                <p className="text-xs text-gray-500">{lead.source}</p>
              </div>
            </div>
            <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full", getScoreColor(lead.score))}>
              {lead.score}
            </span>
          </div>

          <div className="space-y-1.5 text-xs text-gray-600">
            <div className="flex items-center gap-1.5">
              <Building className="h-3 w-3" />
              <span className="truncate">{lead.property_interest}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <DollarSign className="h-3 w-3" />
              <span>${lead.budget_min?.toLocaleString()} - ${lead.budget_max?.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3 w-3" />
              <span>Move-in: {lead.move_in_date ? format(new Date(lead.move_in_date), 'MMM d') : 'Flexible'}</span>
            </div>
          </div>

          <div className="flex items-center justify-between mt-3 pt-2 border-t">
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => e.stopPropagation()}>
                <Phone className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => e.stopPropagation()}>
                <Mail className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => e.stopPropagation()}>
                <MessageSquare className="h-3.5 w-3.5" />
              </Button>
            </div>
            {lead.last_contacted_at && (
              <span className="text-xs text-gray-400">
                {formatDistanceToNow(new Date(lead.last_contacted_at), { addSuffix: true })}
              </span>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
};

// Pipeline Column Component
const PipelineColumn: React.FC<{
  stage: typeof STAGES[0];
  leads: Lead[];
  onLeadClick: (lead: Lead) => void;
  onAddLead: () => void;
}> = ({ stage, leads, onLeadClick, onAddLead }) => {
  return (
    <div className="flex-shrink-0 w-72">
      <div className="bg-gray-100 rounded-lg p-3">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={cn("w-3 h-3 rounded-full", stage.color)} />
            <h3 className="font-semibold text-sm">{stage.name}</h3>
            <Badge variant="secondary" className="text-xs">{leads.length}</Badge>
          </div>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onAddLead}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <Droppable droppableId={stage.id}>
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={cn(
                "min-h-[500px] transition-colors rounded-lg",
                snapshot.isDraggingOver && "bg-indigo-50"
              )}
            >
              {leads.map((lead, index) => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  index={index}
                  onClick={() => onLeadClick(lead)}
                />
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </div>
    </div>
  );
};

// Lead Detail Panel Component
const LeadDetailPanel: React.FC<{
  lead: Lead;
  onClose: () => void;
  onUpdate: (updates: Partial<Lead>) => void;
}> = ({ lead, onClose, onUpdate }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [notes, setNotes] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    loadLeadDetails();
  }, [lead.id]);

  const loadLeadDetails = async () => {
    const [notesData, activitiesData] = await Promise.all([
      api.get(`/crm/leads/${lead.id}/notes`),
      api.get(`/crm/leads/${lead.id}/activities`)
    ]);
    setNotes(notesData);
    setActivities(activitiesData);
  };

  const addNote = async () => {
    if (!newNote.trim()) return;
    await api.post(`/crm/leads/${lead.id}/notes`, { content: newNote });
    setNewNote('');
    loadLeadDetails();
    toast.success('Note added');
  };

  const moveToNextStage = async () => {
    const currentIndex = STAGES.findIndex(s => s.id === lead.stage);
    if (currentIndex < STAGES.length - 1) {
      const nextStage = STAGES[currentIndex + 1].id;
      await api.post(`/crm/leads/${lead.id}/stage`, { stage: nextStage });
      onUpdate({ stage: nextStage });
      toast.success(`Lead moved to ${STAGES[currentIndex + 1].name}`);
    }
  };

  return (
    <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
      <SheetHeader className="pb-4 border-b">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="bg-indigo-100 text-indigo-700">
                {lead.first_name[0]}{lead.last_name[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <SheetTitle className="text-lg">{lead.first_name} {lead.last_name}</SheetTitle>
              <p className="text-sm text-gray-500">{lead.email}</p>
            </div>
          </div>
          <Badge className={cn(
            lead.score >= 80 ? 'bg-emerald-100 text-emerald-700' :
            lead.score >= 60 ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
          )}>
            Score: {lead.score}
          </Badge>
        </div>

        <div className="flex gap-2 mt-4">
          <Button size="sm" variant="outline" className="gap-1">
            <Phone className="h-4 w-4" /> Call
          </Button>
          <Button size="sm" variant="outline" className="gap-1">
            <Mail className="h-4 w-4" /> Email
          </Button>
          <Button size="sm" variant="outline" className="gap-1">
            <MessageSquare className="h-4 w-4" /> SMS
          </Button>
          <Button size="sm" variant="outline" className="gap-1">
            <Calendar className="h-4 w-4" /> Schedule Tour
          </Button>
        </div>
      </SheetHeader>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-4">
          {/* Contact Info */}
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-sm">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-400" />
                <span>{lead.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-400" />
                <span>{lead.phone}</span>
              </div>
            </CardContent>
          </Card>

          {/* Preferences */}
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-sm">Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Property Interest</span>
                <span className="font-medium">{lead.property_interest}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Unit Type</span>
                <span className="font-medium">{lead.unit_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Budget</span>
                <span className="font-medium">${lead.budget_min?.toLocaleString()} - ${lead.budget_max?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Move-in Date</span>
                <span className="font-medium">
                  {lead.move_in_date ? format(new Date(lead.move_in_date), 'MMMM d, yyyy') : 'Flexible'}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-sm">Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {activities.slice(0, 5).map((activity, index) => (
                  <div key={index} className="flex gap-3 text-sm">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2" />
                    <div>
                      <p className="text-gray-700">{activity.description}</p>
                      <p className="text-xs text-gray-400">
                        {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          <div className="space-y-3">
            {activities.map((activity, index) => (
              <div key={index} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center",
                  activity.type === 'email' ? 'bg-blue-100' :
                  activity.type === 'call' ? 'bg-green-100' :
                  activity.type === 'sms' ? 'bg-purple-100' : 'bg-gray-100'
                )}>
                  {activity.type === 'email' && <Mail className="h-4 w-4 text-blue-600" />}
                  {activity.type === 'call' && <Phone className="h-4 w-4 text-green-600" />}
                  {activity.type === 'sms' && <MessageSquare className="h-4 w-4 text-purple-600" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{activity.description}</p>
                  <p className="text-xs text-gray-500">
                    {format(new Date(activity.created_at), 'MMM d, yyyy h:mm a')}
                    {activity.user_name && ` • ${activity.user_name}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="notes" className="mt-4">
          <div className="space-y-4">
            <div className="flex gap-2">
              <Textarea
                placeholder="Add a note..."
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className="min-h-[80px]"
              />
            </div>
            <Button onClick={addNote} className="w-full">Add Note</Button>

            <div className="space-y-3 mt-4">
              {notes.map((note, index) => (
                <div key={index} className="p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                  <p className="text-sm">{note.content}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {note.user_name} • {formatDistanceToNow(new Date(note.created_at), { addSuffix: true })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="tasks" className="mt-4">
          <div className="text-center py-8 text-gray-500">
            <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No pending tasks</p>
            <Button variant="outline" size="sm" className="mt-2">Create Task</Button>
          </div>
        </TabsContent>
      </Tabs>

      <div className="mt-6 pt-4 border-t flex gap-2">
        <Button onClick={moveToNextStage} className="flex-1">
          Move to Next Stage
        </Button>
        <Button variant="outline">
          <Edit className="h-4 w-4" />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Mark as Lost</DropdownMenuItem>
            <DropdownMenuItem>Reassign Lead</DropdownMenuItem>
            <DropdownMenuItem className="text-red-600">Delete Lead</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </SheetContent>
  );
};

// Main CRM Page Component
export default function CRMPage() {
  const [pipeline, setPipeline] = useState<PipelineStage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSource, setFilterSource] = useState('all');
  const [view, setView] = useState<'pipeline' | 'list'>('pipeline');

  useEffect(() => {
    loadPipeline();
  }, []);

  const loadPipeline = async () => {
    try {
      const data = await api.get('/crm/pipeline');
      setPipeline(data);
    } catch (error) {
      toast.error('Failed to load pipeline');
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    // Optimistic update
    const newPipeline = [...pipeline];
    const sourceStage = newPipeline.find(s => s.id === source.droppableId);
    const destStage = newPipeline.find(s => s.id === destination.droppableId);

    if (!sourceStage || !destStage) return;

    const [movedLead] = sourceStage.leads.splice(source.index, 1);
    movedLead.stage = destination.droppableId;
    destStage.leads.splice(destination.index, 0, movedLead);

    setPipeline(newPipeline);

    // API call
    try {
      await api.post(`/crm/leads/${draggableId}/stage`, { stage: destination.droppableId });
      toast.success(`Lead moved to ${STAGES.find(s => s.id === destination.droppableId)?.name}`);
    } catch (error) {
      loadPipeline(); // Revert on error
      toast.error('Failed to update lead stage');
    }
  };

  const handleLeadUpdate = (updates: Partial<Lead>) => {
    if (selectedLead) {
      setSelectedLead({ ...selectedLead, ...updates });
      loadPipeline();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">CRM</h1>
            <p className="text-gray-500">Manage your leads and prospects</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search leads..."
                className="pl-9 w-64"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={filterSource} onValueChange={setFilterSource}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="zillow">Zillow</SelectItem>
                <SelectItem value="apartments_com">Apartments.com</SelectItem>
                <SelectItem value="website">Website</SelectItem>
                <SelectItem value="referral">Referral</SelectItem>
              </SelectContent>
            </Select>
            <Button>
              <Plus className="h-4 w-4 mr-2" /> Add Lead
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-4 mt-4">
          {STAGES.map(stage => {
            const stageData = pipeline.find(p => p.id === stage.id);
            return (
              <div key={stage.id} className="flex items-center gap-2 text-sm">
                <div className={cn("w-2 h-2 rounded-full", stage.color)} />
                <span className="text-gray-500">{stage.name}:</span>
                <span className="font-semibold">{stageData?.count || 0}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pipeline */}
      <div className="flex-1 overflow-auto p-6 bg-gray-50">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 h-full">
            {STAGES.map(stage => {
              const stageData = pipeline.find(p => p.id === stage.id);
              return (
                <PipelineColumn
                  key={stage.id}
                  stage={stage}
                  leads={stageData?.leads || []}
                  onLeadClick={setSelectedLead}
                  onAddLead={() => {}}
                />
              );
            })}
          </div>
        </DragDropContext>
      </div>

      {/* Lead Detail Sheet */}
      <Sheet open={!!selectedLead} onOpenChange={() => setSelectedLead(null)}>
        {selectedLead && (
          <LeadDetailPanel
            lead={selectedLead}
            onClose={() => setSelectedLead(null)}
            onUpdate={handleLeadUpdate}
          />
        )}
      </Sheet>
    </div>
  );
}
