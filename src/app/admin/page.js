'use client';

import { useState, useEffect } from 'react';

const getIntentScoreColor = (score) => {
  if (score > 70) return { bg: 'bg-green-100', text: 'text-green-800', badge: 'bg-green-500' };
  if (score >= 40) return { bg: 'bg-yellow-100', text: 'text-yellow-800', badge: 'bg-yellow-500' };
  return { bg: 'bg-red-100', text: 'text-red-800', badge: 'bg-red-500' };
};

const getStageColor = (stage) => {
  const colors = {
    'new': { bg: 'bg-blue-100', text: 'text-blue-800' },
    'lead_capture': { bg: 'bg-blue-100', text: 'text-blue-800' },
    'counselling': { bg: 'bg-purple-100', text: 'text-purple-800' },
    'registration': { bg: 'bg-orange-100', text: 'text-orange-800' },
    'payment_initiated': { bg: 'bg-orange-100', text: 'text-orange-800' },
    'deferred': { bg: 'bg-yellow-100', text: 'text-yellow-800' },
    'human_handoff': { bg: 'bg-red-100', text: 'text-red-800' },
    'enrolled': { bg: 'bg-green-100', text: 'text-green-800' },
  };
  return colors[stage] || { bg: 'bg-gray-100', text: 'text-gray-800' };
};

const formatTime = (timestamp) => {
  if (!timestamp) return 'N/A';
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
};

const StatCard = ({ title, value, icon }) => (
  <div className="bg-white rounded-lg shadow p-6 flex items-center space-x-4">
    <div className="text-3xl">{icon}</div>
    <div>
      <p className="text-gray-600 text-sm">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

const LeadCard = ({ lead, isSelected, onClick }) => {
  const intentColor = getIntentScoreColor(lead.intent_score);
  const stageColor = getStageColor(lead.conversation_stage);

  return (
    <div
      onClick={onClick}
      className={`p-4 border rounded-lg cursor-pointer transition-all ${
        isSelected
          ? 'bg-blue-50 border-blue-500 shadow-md'
          : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow'
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 truncate">
            {lead.name || 'Anonymous'}
          </h3>
          <p className="text-sm text-gray-600 truncate">{lead.phone || 'N/A'}</p>
        </div>
        <div className={`inline-block px-2 py-1 text-xs font-semibold rounded ${intentColor.bg} ${intentColor.text}`}>
          {Math.round(lead.intent_score)}
        </div>
      </div>

      <div className="mb-2">
        <p className="text-xs text-gray-600">
          {lead.programme_interest || 'No programme selected'}
        </p>
      </div>

      <div className="flex justify-between items-center text-xs">
        <span className={`inline-block px-2 py-1 rounded ${stageColor.bg} ${stageColor.text}`}>
          {lead.conversation_stage?.replace('_', ' ') || 'Unknown'}
        </span>
        <span className="text-gray-500">
          {formatTime(lead.last_interaction)}
        </span>
      </div>
    </div>
  );
};

const MessageBubble = ({ message, isBot }) => {
  const formattedTime = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className={`flex ${isBot ? 'justify-start' : 'justify-end'} mb-3`}>
      <div
        className={`max-w-xs rounded-lg p-3 ${
          isBot
            ? 'bg-gray-200 text-gray-900'
            : 'bg-blue-600 text-white'
        }`}
      >
        <p className="text-sm break-words">{message.content}</p>
        <p className={`text-xs mt-1 ${isBot ? 'text-gray-600' : 'text-blue-100'}`}>
          {formattedTime}
          {message.skill && <span className="ml-2 font-semibold">[{message.skill}]</span>}
        </p>
      </div>
    </div>
  );
};

const ConversationTranscript = ({ conversations }) => {
  if (!conversations || conversations.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No conversation history available
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {conversations.map((conv) => (
        <MessageBubble
          key={conv.id}
          message={conv}
          isBot={conv.role === 'assistant'}
        />
      ))}
    </div>
  );
};

const LeadDetailPanel = ({ lead, conversations, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500">Loading lead details...</div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-gray-500 text-lg">Select a lead to view details</p>
          <p className="text-gray-400 text-sm mt-2">
            Click on any lead from the list to see their information and conversation history
          </p>
        </div>
      </div>
    );
  }

  const intentColor = getIntentScoreColor(lead.intent_score);
  const stageColor = getStageColor(lead.conversation_stage);

  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 border-b">
        <h2 className="text-2xl font-bold">{lead.name || 'Anonymous Lead'}</h2>
        <p className="text-blue-100 mt-1">{lead.phone || 'No phone'}</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Lead Info Section */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Lead Information</h3>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-xs text-gray-600 uppercase tracking-wide">Intent Score</p>
              <div className="mt-2">
                <div className={`inline-block text-2xl font-bold ${intentColor.text}`}>
                  {Math.round(lead.intent_score)}
                </div>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${intentColor.badge}`}
                    style={{ width: `${Math.min(lead.intent_score, 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-xs text-gray-600 uppercase tracking-wide">Status</p>
              <div className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-semibold ${stageColor.bg} ${stageColor.text}`}>
                {lead.conversation_stage?.replace('_', ' ') || 'Unknown'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-xs text-gray-600 uppercase tracking-wide">Programme Interest</p>
              <p className="mt-2 text-gray-900 font-medium">{lead.programme_interest || 'Not specified'}</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-xs text-gray-600 uppercase tracking-wide">Last Interaction</p>
              <p className="mt-2 text-gray-900 font-medium">{formatTime(lead.last_interaction)}</p>
            </div>
          </div>

          {/* Additional Fields */}
          <div className="mt-4 bg-gray-50 p-4 rounded-lg">
            <p className="text-xs text-gray-600 uppercase tracking-wide mb-3">Collected Information</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Email:</span>
                <span className="text-gray-900 font-medium">{lead.email || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Experience:</span>
                <span className="text-gray-900 font-medium">{lead.work_experience || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Conversations:</span>
                <span className="text-gray-900 font-medium">{lead.conversation_count || 0}</span>
              </div>
              {lead.notes && (
                <div className="mt-3 pt-3 border-t">
                  <p className="text-gray-600 mb-1">Notes:</p>
                  <p className="text-gray-900 bg-white p-2 rounded border border-gray-200">{lead.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Conversation Transcript */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversation History</h3>
          <div className="bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto">
            <ConversationTranscript conversations={conversations} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default function AdminDashboard() {
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [selectedConversations, setSelectedConversations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [stats, setStats] = useState({
    totalLeads: 0,
    activeConversations: 0,
    inCounselling: 0,
    paymentsCompleted: 0,
  });

  // Fetch leads list
  const fetchLeads = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/leads');
      if (!response.ok) throw new Error('Failed to fetch leads');

      const data = await response.json();
      const leadsArray = data.leads || [];
      setLeads(leadsArray);

      // Calculate stats
      const totalLeads = leadsArray.length;
      const activeConversations = leadsArray.filter(l => l.conversation_count > 0).length;
      const inCounselling = leadsArray.filter(l => l.conversation_stage === 'counselling').length;
      const paymentsCompleted = leadsArray.filter(
        l => l.conversation_stage === 'payment_initiated' || l.conversation_stage === 'enrolled'
      ).length;

      setStats({
        totalLeads,
        activeConversations,
        inCounselling,
        paymentsCompleted,
      });
    } catch (error) {
      console.error('Error fetching leads:', error);
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch lead details
  const fetchLeadDetails = async (sessionId) => {
    try {
      setDetailLoading(true);
      const response = await fetch(`/api/leads?session_id=${sessionId}`);
      if (!response.ok) throw new Error('Failed to fetch lead details');

      const data = await response.json();
      setSelectedLead(data.lead);
      setSelectedConversations(data.conversations || []);
    } catch (error) {
      console.error('Error fetching lead details:', error);
      setSelectedConversations([]);
    } finally {
      setDetailLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchLeads();
  }, []);

  // Auto-refresh every 10 seconds
  useEffect(() => {
    const interval = setInterval(fetchLeads, 10000);
    return () => clearInterval(interval);
  }, []);

  // Handle lead selection
  const handleSelectLead = (lead) => {
    setSelectedLead(lead);
    fetchLeadDetails(lead.session_id);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Admissions CRM Dashboard
          </h1>
          <p className="text-gray-600">
            Manage and track all leads and their enrollment journey
          </p>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <StatCard
            title="Total Leads"
            value={stats.totalLeads}
            icon="👥"
          />
          <StatCard
            title="Active Conversations"
            value={stats.activeConversations}
            icon="💬"
          />
          <StatCard
            title="In Counselling"
            value={stats.inCounselling}
            icon="🎓"
          />
          <StatCard
            title="Payments Completed"
            value={stats.paymentsCompleted}
            icon="✅"
          />
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-10 gap-6 h-[600px]">
          {/* Left Panel - Lead List (40%) */}
          <div className="col-span-4 bg-white rounded-lg shadow overflow-hidden flex flex-col">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 border-b">
              <h2 className="text-lg font-semibold">Leads</h2>
              <p className="text-blue-100 text-sm mt-1">
                Sorted by intent score
              </p>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-500">Loading leads...</p>
                </div>
              ) : leads.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <p className="text-gray-500">No leads yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {leads.map((lead) => (
                    <LeadCard
                      key={lead.session_id}
                      lead={lead}
                      isSelected={selectedLead?.session_id === lead.session_id}
                      onClick={() => handleSelectLead(lead)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Lead Detail (60%) */}
          <div className="col-span-6">
            <LeadDetailPanel
              lead={selectedLead}
              conversations={selectedConversations}
              isLoading={detailLoading}
            />
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-6 text-center text-sm text-gray-600">
          Dashboard auto-refreshes every 10 seconds
        </div>
      </div>
    </div>
  );
}
