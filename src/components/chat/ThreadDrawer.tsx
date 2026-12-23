import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Message } from '../../types';
import { X, Reply, Send, CornerDownRight } from 'lucide-react';

interface ThreadDrawerProps {
  parentMessage: Message | null;
  onClose: () => void;
  onOpenProfile: (userId: string) => void;
}

export const ThreadDrawer: React.FC<ThreadDrawerProps> = ({
  parentMessage,
  onClose,
  onOpenProfile,
}) => {
  const { messages, sendMessage, currentUser } = useApp();
  const [replyText, setReplyText] = useState('');

  if (!parentMessage) return null;

  // Find all messages replying to parentMessage.id
  const threadReplies = messages.filter((m) => m.replyToId === parentMessage.id);

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    sendMessage({
      type: 'text',
      text: replyText.trim(),
      replyToId: parentMessage.id,
      replyToMessage: {
        id: parentMessage.id,
        senderName: parentMessage.senderName,
        text: parentMessage.text || 'Message',
      },
    });

    setReplyText('');
  };

  return (
    <div className="w-80 bg-zinc-900 border-l border-zinc-800 flex flex-col h-full shrink-0 shadow-xl z-20">
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60">
        <div className="flex items-center gap-2 text-zinc-200 font-semibold text-xs">
          <Reply className="w-4 h-4 text-indigo-400" />
          <span>Threaded Discussion</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Parent Message Card */}
      <div className="p-4 border-b border-zinc-800 bg-zinc-950/30">
        <div className="flex items-center gap-2 mb-1.5">
          <img
            src={parentMessage.senderAvatar}
            alt={parentMessage.senderName}
            className="w-7 h-7 rounded-lg object-cover"
          />
          <div>
            <p className="text-xs font-semibold text-zinc-200">{parentMessage.senderName}</p>
            <p className="text-[10px] text-zinc-500">
              {new Date(parentMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
        <p className="text-xs text-zinc-300 leading-relaxed bg-zinc-900/80 p-2.5 rounded-xl border border-zinc-800/80">
          {parentMessage.text || 'Media Message'}
        </p>
      </div>

      {/* Thread Replies List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
          Replies ({threadReplies.length})
        </div>

        {threadReplies.length === 0 ? (
          <div className="py-8 text-center text-xs text-zinc-500">
            No replies yet in this thread. Be the first to answer!
          </div>
        ) : (
          threadReplies.map((reply) => (
            <div key={reply.id} className="flex gap-2.5 p-2 bg-zinc-950/40 rounded-xl border border-zinc-800/60">
              <img
                src={reply.senderAvatar}
                alt={reply.senderName}
                className="w-6 h-6 rounded-lg object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-300">{reply.senderName}</span>
                  <span className="text-[9px] text-zinc-500">
                    {new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-zinc-300 mt-0.5">{reply.text}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Reply Input Box */}
      <form onSubmit={handleSendReply} className="p-3 border-t border-zinc-800 bg-zinc-950/80 flex items-center gap-2">
        <input
          type="text"
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="Reply in thread..."
          className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-all"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
