import React, { useRef, useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MessageItem } from './MessageItem';
import { MessageInput } from './MessageInput';
import { Message } from '../../types';
import { Pin, Sparkles, MessageSquare, ChevronDown, Bot } from 'lucide-react';

interface ChatAreaProps {
  onOpenProfile: (userId: string) => void;
  onOpenReplyThread: (message: Message) => void;
  onOpenPollModal: () => void;
  onOpenEventModal: () => void;
  onOpenWhiteboardModal: () => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  onOpenProfile,
  onOpenReplyThread,
  onOpenPollModal,
  onOpenEventModal,
  onOpenWhiteboardModal,
}) => {
  const {
    activeGroup,
    activeChannel,
    activeChannelMessages,
    searchQuery,
    callGroupBot,
  } = useApp();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showPinned, setShowPinned] = useState(false);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChannelMessages.length]);

  if (!activeGroup || !activeChannel) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950 p-6 text-center text-zinc-500">
        <div className="w-16 h-16 rounded-2xl bg-zinc-900 flex items-center justify-center text-3xl mb-3">
          💬
        </div>
        <h3 className="text-base font-semibold text-zinc-300">Select or Join a Group</h3>
        <p className="text-xs text-zinc-500 max-w-sm mt-1">
          Avni group is designed for group-first communities. Discover public groups or join using an invite code!
        </p>
      </div>
    );
  }

  // Filter messages by search query if present
  const filteredMessages = activeChannelMessages.filter((msg) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      msg.text?.toLowerCase().includes(q) ||
      msg.senderName.toLowerCase().includes(q) ||
      msg.mediaName?.toLowerCase().includes(q)
    );
  });

  // Pinned Messages list
  const pinnedMessages = activeChannelMessages.filter((m) => m.isPinned);

  return (
    <div className="flex-1 flex flex-col bg-zinc-950 min-h-0 relative">
      {/* Pinned Messages Banner */}
      {pinnedMessages.length > 0 && (
        <div className="bg-indigo-950/60 border-b border-indigo-900/50 px-4 py-2 flex items-center justify-between text-xs text-indigo-300 shrink-0 z-10">
          <div className="flex items-center gap-2 truncate">
            <Pin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="font-semibold">{pinnedMessages.length} Pinned Message(s):</span>
            <span className="truncate text-zinc-300">
              "{pinnedMessages[pinnedMessages.length - 1].text}"
            </span>
          </div>
          <button
            onClick={() => setShowPinned((prev) => !prev)}
            className="text-[11px] underline text-indigo-400 hover:text-indigo-300 ml-2 shrink-0"
          >
            {showPinned ? 'Hide' : 'View All'}
          </button>
        </div>
      )}

      {/* Message History Stream */}
      <div className="flex-1 overflow-y-auto custom-scrollbar py-4 space-y-1">
        {/* Channel Welcome Hero */}
        <div className="px-6 py-6 mb-4 border-b border-zinc-900 bg-zinc-900/30 rounded-2xl mx-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 flex items-center justify-center text-2xl mb-3">
            #
          </div>
          <h1 className="text-xl font-bold text-white">Welcome to #{activeChannel.name}!</h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-lg leading-relaxed">
            {activeChannel.description ||
              `This is the start of the #${activeChannel.name} topic channel in ${activeGroup.name}. Share updates, start polls, or summon @GroupBot for AI answers!`}
          </p>

          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={() => callGroupBot('Give a quick friendly welcome message and summary of this group!')}
              className="px-3 py-1.5 rounded-xl bg-purple-950/80 hover:bg-purple-900 text-purple-300 border border-purple-800/60 text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              Ask @GroupBot for Intro
            </button>
          </div>
        </div>

        {/* Message Item List */}
        {filteredMessages.length === 0 ? (
          <div className="py-12 text-center text-xs text-zinc-500">
            {searchQuery
              ? `No messages match search query "${searchQuery}"`
              : 'No messages yet in this channel. Send the first message below!'}
          </div>
        ) : (
          filteredMessages.map((msg) => (
            <MessageItem
              key={msg.id}
              message={msg}
              onOpenProfile={onOpenProfile}
              onOpenReplyThread={onOpenReplyThread}
            />
          ))
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Controls */}
      <MessageInput
        onOpenPollModal={onOpenPollModal}
        onOpenEventModal={onOpenEventModal}
        onOpenWhiteboardModal={onOpenWhiteboardModal}
      />
    </div>
  );
};
