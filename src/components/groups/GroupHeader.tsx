import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Hash,
  Search,
  Sparkles,
  PhoneCall,
  Info,
  ChevronDown,
  Plus,
  FolderOpen,
  Wrench,
  Users,
  MessageSquare,
} from 'lucide-react';

interface GroupHeaderProps {
  onToggleInfoDrawer: () => void;
  onOpenAiSummary: () => void;
  onAddChannelClick: () => void;
}

export const GroupHeader: React.FC<GroupHeaderProps> = ({
  onToggleInfoDrawer,
  onOpenAiSummary,
  onAddChannelClick,
}) => {
  const {
    activeGroup,
    activeChannel,
    setActiveChannelId,
    isInVoiceRoom,
    toggleVoiceRoom,
    searchQuery,
    setSearchQuery,
    activeTab,
    setActiveTab,
    currentUser,
  } = useApp();

  if (!activeGroup) {
    return (
      <header className="h-16 border-b border-zinc-800 bg-zinc-900/80 px-6 flex items-center justify-between">
        <span className="text-zinc-500 text-sm">No active group selected</span>
      </header>
    );
  }

  const userMember = activeGroup.members.find((m) => m.userId === currentUser.id);
  const isAdmin = userMember?.role === 'owner' || userMember?.role === 'admin';

  return (
    <header className="bg-zinc-900 border-b border-zinc-800 shrink-0 z-20">
      {/* Top Bar */}
      <div className="h-16 px-4 flex items-center justify-between gap-3">
        {/* Left: Group & Channel Title */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-xl shrink-0 shadow-sm">
            {activeGroup.icon}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-white text-base truncate">{activeGroup.name}</h2>
              <span className="text-[10px] font-mono text-zinc-400 bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800 shrink-0">
                #{activeChannel?.name || 'general'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 truncate">
              {activeGroup.members.length} members • {activeGroup.description}
            </p>
          </div>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Search Box */}
          <div className="relative hidden md:block">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chat & media..."
              className="w-44 pl-8 pr-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-all focus:w-56"
            />
          </div>

          {/* AI Summary Button */}
          <button
            onClick={onOpenAiSummary}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-medium rounded-xl shadow-sm transition-all"
            title="Generate AI summary of recent messages"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI Summary</span>
          </button>

          {/* Live Voice Room Button */}
          <button
            onClick={toggleVoiceRoom}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl transition-all shadow-sm ${
              isInVoiceRoom
                ? 'bg-emerald-600 text-white animate-pulse'
                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/60'
            }`}
          >
            <PhoneCall className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">{isInVoiceRoom ? 'Voice Live' : 'Voice Room'}</span>
          </button>

          {/* Group Info Drawer Toggle */}
          <button
            onClick={onToggleInfoDrawer}
            className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700/60 transition-colors"
            title="Group Info & Settings"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs & Channel Bar */}
      <div className="px-4 border-t border-zinc-800/80 bg-zinc-950/40 flex items-center justify-between overflow-x-auto custom-scrollbar">
        {/* Topic Channels List */}
        <div className="flex items-center gap-1 py-1.5">
          <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider px-2">
            Channels:
          </span>
          {activeGroup.channels.map((ch) => {
            const isSelected = ch.id === activeChannel?.id && activeTab === 'chat';
            return (
              <button
                key={ch.id}
                onClick={() => {
                  setActiveChannelId(ch.id);
                  setActiveTab('chat');
                }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  isSelected
                    ? 'bg-zinc-800 text-indigo-300 border border-zinc-700/80'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`}
              >
                <Hash className="w-3 h-3 text-zinc-500" />
                <span>{ch.name}</span>
              </button>
            );
          })}

          {isAdmin && (
            <button
              onClick={onAddChannelClick}
              className="p-1 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors ml-1"
              title="Add Topic Channel"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* View Tabs: Chat | Media | Tools | Members */}
        <div className="flex items-center gap-1 py-1 shrink-0 ml-4 border-l border-zinc-800 pl-3">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'chat' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <MessageSquare className="w-3 h-3" />
            Chat
          </button>

          <button
            onClick={() => setActiveTab('media')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'media' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <FolderOpen className="w-3 h-3" />
            Files
          </button>

          <button
            onClick={() => setActiveTab('tools')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'tools' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Wrench className="w-3 h-3" />
            Tools & Polls
          </button>

          <button
            onClick={() => setActiveTab('members')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'members' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Users className="w-3 h-3" />
            Members
          </button>
        </div>
      </div>
    </header>
  );
};
