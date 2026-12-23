import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Monitor,
  Hand,
  Volume2,
  Users,
  Sparkles,
  X,
} from 'lucide-react';

interface VoiceRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VoiceRoomModal: React.FC<VoiceRoomModalProps> = ({ isOpen, onClose }) => {
  const {
    activeGroup,
    isInVoiceRoom,
    toggleVoiceRoom,
    isMicMuted,
    toggleMic,
    isCameraOn,
    toggleCamera,
    isScreenSharing,
    toggleScreenShare,
    currentUser,
  } = useApp();

  if (!isOpen || !isInVoiceRoom) return null;

  const members = activeGroup?.members || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl bg-zinc-950 border border-zinc-800 shadow-2xl flex flex-col h-[80vh] text-zinc-100">
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600/30 text-emerald-400 border border-emerald-500/40 flex items-center justify-center text-xl animate-pulse">
              🎙️
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Live Voice Stage • {activeGroup?.name || 'Group'}
              </h2>
              <p className="text-xs text-zinc-400">
                {members.length} participants connected • HD Audio 24kHz
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video & Speaker Stage Grid */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 md:grid-cols-3 gap-4 custom-scrollbar">
          {members.map((m, idx) => {
            const isMe = m.userId === currentUser.id;
            const speaking = idx === 0 || idx === 1;

            return (
              <div
                key={m.userId}
                className={`relative rounded-2xl overflow-hidden border transition-all flex flex-col items-center justify-center p-6 bg-zinc-900 ${
                  speaking ? 'border-emerald-500/80 ring-2 ring-emerald-500/20' : 'border-zinc-800'
                }`}
              >
                {/* Simulated Camera Video stream or Avatar */}
                {isMe && isCameraOn ? (
                  <div className="w-full h-36 bg-gradient-to-tr from-indigo-900 to-zinc-900 rounded-xl flex items-center justify-center text-indigo-400 font-bold text-xs border border-indigo-500/30 animate-pulse">
                    🎥 Camera Video Stream Active
                  </div>
                ) : (
                  <div className="relative">
                    <img
                      src={m.user.avatar}
                      alt={m.user.name}
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-zinc-700"
                    />
                    {speaking && (
                      <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-zinc-900 flex items-center justify-center text-[10px] text-white">
                        <Volume2 className="w-3 h-3 animate-ping" />
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-3 text-center">
                  <p className="font-bold text-white text-xs truncate flex items-center justify-center gap-1">
                    {m.user.name} {isMe && '(You)'}
                  </p>
                  <p className="text-[10px] font-mono text-zinc-400 capitalize mt-0.5">{m.role}</p>
                </div>

                {/* Mic Indicator Badge */}
                <div className="absolute top-3 right-3 p-1.5 rounded-lg bg-zinc-950/80 border border-zinc-800 text-xs">
                  {isMe && isMicMuted ? (
                    <MicOff className="w-3.5 h-3.5 text-red-400" />
                  ) : (
                    <Mic className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Call Controls Bar */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-900/80 flex items-center justify-center gap-4">
          <button
            onClick={toggleMic}
            className={`p-3.5 rounded-2xl transition-all ${
              isMicMuted ? 'bg-red-600 text-white' : 'bg-zinc-800 hover:bg-zinc-700 text-white'
            }`}
            title={isMicMuted ? 'Unmute Mic' : 'Mute Mic'}
          >
            {isMicMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            onClick={toggleCamera}
            className={`p-3.5 rounded-2xl transition-all ${
              isCameraOn ? 'bg-indigo-600 text-white' : 'bg-zinc-800 hover:bg-zinc-700 text-white'
            }`}
            title="Toggle Camera"
          >
            {isCameraOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </button>

          <button
            onClick={toggleScreenShare}
            className={`p-3.5 rounded-2xl transition-all ${
              isScreenSharing ? 'bg-indigo-600 text-white' : 'bg-zinc-800 hover:bg-zinc-700 text-white'
            }`}
            title="Share Screen"
          >
            <Monitor className="w-5 h-5" />
          </button>

          <button
            onClick={() => toggleVoiceRoom()}
            className="px-6 py-3.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-2xl text-xs flex items-center gap-2 shadow-lg transition-all"
          >
            <PhoneOff className="w-4 h-4" /> Disconnect
          </button>
        </div>
      </div>
    </div>
  );
};
