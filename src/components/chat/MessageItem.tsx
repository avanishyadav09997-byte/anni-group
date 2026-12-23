import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Message, User } from '../../types';
import {
  Pin,
  Smile,
  Reply,
  MoreVertical,
  Edit2,
  Trash2,
  Play,
  Pause,
  FileText,
  Calendar,
  BarChart2,
  Sparkles,
  CheckCircle2,
  MapPin,
  Clock,
  Send,
} from 'lucide-react';

interface MessageItemProps {
  message: Message;
  onOpenProfile: (userId: string) => void;
  onOpenReplyThread: (message: Message) => void;
}

const COMMON_EMOJIS = ['👍', '❤️', '😂', '🔥', '😮', '📌', '💡', '🎉'];

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  onOpenProfile,
  onOpenReplyThread,
}) => {
  const {
    currentUser,
    activeGroup,
    addReaction,
    togglePinMessage,
    deleteMessage,
    editMessage,
    votePoll,
    rsvpEvent,
  } = useApp();

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.text || '');

  const isBot = !!message.isBotMessage;
  const isMe = !isBot && message.senderId === currentUser.id;

  // Admin permission check
  const myMember = activeGroup?.members.find((m) => m.userId === currentUser.id);
  const isAdmin = myMember?.role === 'owner' || myMember?.role === 'admin';

  const handleSaveEdit = () => {
    if (editText.trim()) {
      editMessage(message.id, editText.trim());
      setIsEditing(false);
    }
  };

  const handleAudioPlay = () => {
    setIsPlayingAudio((prev) => !prev);
    // Audio playback toggle simulation
  };

  const formattedTime = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      className={`group relative flex gap-3 px-4 py-2 transition-colors hover:bg-zinc-800/30 ${
        message.isPinned ? 'bg-indigo-950/20 border-l-2 border-indigo-500' : ''
      }`}
    >
      {/* Sender Avatar */}
      <button
        onClick={() => onOpenProfile(message.senderId)}
        className="shrink-0 self-start mt-0.5 focus:outline-none"
      >
        <img
          src={message.senderAvatar}
          alt={message.senderName}
          className={`w-9 h-9 rounded-xl object-cover border ${
            isBot ? 'border-purple-500/60 ring-2 ring-purple-500/20' : 'border-zinc-700/60'
          }`}
        />
      </button>

      {/* Message Body */}
      <div className="flex-1 min-w-0">
        {/* Header: Sender Name & Timestamp */}
        <div className="flex items-center gap-2 mb-1">
          <button
            onClick={() => onOpenProfile(message.senderId)}
            className="text-xs font-semibold text-zinc-200 hover:text-indigo-400 transition-colors flex items-center gap-1.5"
          >
            {message.senderName}
            {isBot && (
              <span className="text-[9px] font-mono px-1.5 py-0.2 bg-purple-950 text-purple-300 border border-purple-800/60 rounded font-normal">
                BOT
              </span>
            )}
          </button>
          <span className="text-[10px] text-zinc-500">{formattedTime}</span>
          {message.isEdited && <span className="text-[9px] text-zinc-500">(edited)</span>}
          {message.isPinned && (
            <span className="text-[10px] text-amber-400 flex items-center gap-0.5">
              <Pin className="w-2.5 h-2.5" /> Pinned
            </span>
          )}
        </div>

        {/* Reply To Reference Box */}
        {message.replyToMessage && (
          <div className="mb-2 p-2 rounded-lg bg-zinc-950/80 border-l-2 border-indigo-500 text-xs text-zinc-400 flex items-center gap-2">
            <Reply className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="font-medium text-zinc-300">{message.replyToMessage.senderName}:</span>
            <span className="truncate">{message.replyToMessage.text}</span>
          </div>
        )}

        {/* Content View */}
        {isEditing ? (
          <div className="space-y-2 mt-1">
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
            />
            <div className="flex gap-2">
              <button
                onClick={handleSaveEdit}
                className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-medium rounded-md"
              >
                Save
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[11px] font-medium rounded-md"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Plain Text */}
            {message.text && (
              <p className="text-xs text-zinc-200 leading-relaxed whitespace-pre-wrap break-words">
                {message.text}
              </p>
            )}

            {/* Image Attachment */}
            {message.type === 'image' && message.mediaUrl && (
              <div className="mt-1 max-w-sm rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950">
                <img
                  src={message.mediaUrl}
                  alt={message.mediaName || 'Uploaded Media'}
                  className="w-full h-auto max-h-72 object-cover"
                />
                <div className="p-2 text-[10px] text-zinc-400 flex items-center justify-between border-t border-zinc-900">
                  <span className="truncate">{message.mediaName || 'Image'}</span>
                  <span>{message.mediaSize}</span>
                </div>
              </div>
            )}

            {/* Video Attachment */}
            {message.type === 'video' && message.mediaUrl && (
              <div className="mt-1 max-w-sm rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950">
                <video controls src={message.mediaUrl} className="w-full max-h-72 rounded-t-xl" />
                <div className="p-2 text-[10px] text-zinc-400 flex items-center justify-between">
                  <span className="truncate">{message.mediaName || 'Video'}</span>
                  <span>{message.mediaSize}</span>
                </div>
              </div>
            )}

            {/* Document Attachment */}
            {message.type === 'document' && (
              <div className="mt-1 max-w-xs p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-950 text-indigo-400 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0 text-xs">
                  <p className="font-medium text-zinc-200 truncate">{message.mediaName || 'Document.pdf'}</p>
                  <p className="text-[10px] text-zinc-500">{message.mediaSize || '1.2 MB'}</p>
                </div>
              </div>
            )}

            {/* Voice Note Audio Player */}
            {message.type === 'voice' && (
              <div className="mt-1 max-w-xs p-3 rounded-xl bg-gradient-to-r from-zinc-950 to-zinc-900 border border-zinc-800 flex items-center gap-3">
                <button
                  onClick={handleAudioPlay}
                  className="w-9 h-9 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shrink-0 shadow-md transition-transform active:scale-95"
                >
                  {isPlayingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-[10px] text-zinc-400 mb-1">
                    <span>Voice Note</span>
                    <span>{message.audioDuration || 12}s</span>
                  </div>
                  {/* Simulated Waveform Bars */}
                  <div className="flex items-center gap-1 h-4">
                    {[40, 70, 30, 90, 60, 100, 40, 80, 50, 30, 90, 60, 40].map((h, idx) => (
                      <span
                        key={idx}
                        style={{ height: `${h}%` }}
                        className={`w-1 rounded-full transition-colors ${
                          isPlayingAudio ? 'bg-indigo-400 animate-pulse' : 'bg-zinc-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Interactive Poll */}
            {message.type === 'poll' && message.poll && (
              <div className="mt-2 max-w-sm p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider">
                  <BarChart2 className="w-4 h-4" /> Group Poll
                </div>
                <h4 className="text-xs font-semibold text-white">{message.poll.question}</h4>

                <div className="space-y-2">
                  {message.poll.options.map((option) => {
                    const totalVotes = message.poll!.options.reduce((sum, o) => sum + o.votes.length, 0);
                    const optionVotes = option.votes.length;
                    const pct = totalVotes > 0 ? Math.round((optionVotes / totalVotes) * 100) : 0;
                    const hasVoted = option.votes.includes(currentUser.id);

                    return (
                      <button
                        key={option.id}
                        onClick={() => votePoll(message.id, option.id)}
                        className={`w-full text-left p-2.5 rounded-xl border relative overflow-hidden transition-all ${
                          hasVoted
                            ? 'border-indigo-500/80 bg-indigo-950/30'
                            : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
                        }`}
                      >
                        {/* Progress Bar Background */}
                        <div
                          style={{ width: `${pct}%` }}
                          className="absolute inset-y-0 left-0 bg-indigo-600/20 transition-all duration-300"
                        />
                        <div className="relative z-10 flex items-center justify-between text-xs">
                          <span className="font-medium text-zinc-200 flex items-center gap-1.5">
                            {hasVoted && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />}
                            {option.text}
                          </span>
                          <span className="text-[11px] font-mono text-zinc-400">
                            {pct}% ({optionVotes})
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Interactive Event Card */}
            {message.type === 'event' && message.event && (
              <div className="mt-2 max-w-sm p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  <Calendar className="w-4 h-4" /> Group Event
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{message.event.title}</h4>
                  <p className="text-xs text-zinc-400 mt-1">{message.event.description}</p>
                </div>

                <div className="space-y-1.5 text-xs text-zinc-300 pt-1">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Clock className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{new Date(message.event.dateTime).toLocaleString()}</span>
                  </div>
                  {message.event.location && (
                    <div className="flex items-center gap-2 text-zinc-400">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{message.event.location}</span>
                    </div>
                  )}
                </div>

                {/* RSVP Controls */}
                <div className="pt-2 border-t border-zinc-900 flex items-center gap-2">
                  <button
                    onClick={() => rsvpEvent(message.id, 'going')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      message.event.goingUsers.includes(currentUser.id)
                        ? 'bg-emerald-600 text-white border-emerald-500'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
                    }`}
                  >
                    Going ({message.event.goingUsers.length})
                  </button>
                  <button
                    onClick={() => rsvpEvent(message.id, 'maybe')}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      message.event.maybeUsers.includes(currentUser.id)
                        ? 'bg-amber-600 text-white border-amber-500'
                        : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
                    }`}
                  >
                    Maybe ({message.event.maybeUsers.length})
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Reaction Badges */}
        {message.reactions && message.reactions.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {message.reactions.map((rx) => {
              const hasReacted = rx.users.includes(currentUser.id);
              return (
                <button
                  key={rx.emoji}
                  onClick={() => addReaction(message.id, rx.emoji)}
                  className={`px-2 py-0.5 rounded-lg text-xs flex items-center gap-1 border transition-all ${
                    hasReacted
                      ? 'bg-indigo-950/80 border-indigo-500/60 text-indigo-300 font-medium'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <span>{rx.emoji}</span>
                  <span className="text-[10px] font-mono">{rx.count}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Hover Action Toolbar */}
      <div className="absolute right-4 top-2 opacity-0 group-hover:opacity-100 transition-opacity bg-zinc-900 border border-zinc-800 rounded-xl shadow-lg p-1 flex items-center gap-1 z-10">
        <button
          onClick={() => setShowEmojiPicker((prev) => !prev)}
          className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
          title="Add reaction"
        >
          <Smile className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => onOpenReplyThread(message)}
          className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
          title="Reply in thread"
        >
          <Reply className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => togglePinMessage(message.id)}
          className={`p-1.5 rounded-lg transition-colors ${
            message.isPinned
              ? 'text-amber-400 bg-amber-950/50'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
          }`}
          title={message.isPinned ? 'Unpin message' : 'Pin message'}
        >
          <Pin className="w-3.5 h-3.5" />
        </button>

        {(isMe || isAdmin) && (
          <div className="relative">
            <button
              onClick={() => setShowMenu((prev) => !prev)}
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-32 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl py-1 z-20 text-xs">
                {isMe && (
                  <button
                    onClick={() => {
                      setIsEditing(true);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-zinc-300 hover:bg-zinc-800 hover:text-white text-left"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                )}
                <button
                  onClick={() => {
                    deleteMessage(message.id);
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-red-400 hover:bg-red-950/50 text-left"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Emoji Picker Dropdown */}
      {showEmojiPicker && (
        <div className="absolute right-4 top-10 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl p-2 flex items-center gap-1.5 z-20 animate-in fade-in zoom-in-95">
          {COMMON_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => {
                addReaction(message.id, emoji);
                setShowEmojiPicker(false);
              }}
              className="p-1 hover:bg-zinc-800 rounded-lg text-sm transition-transform hover:scale-125"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
