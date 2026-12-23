import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Send,
  Paperclip,
  Mic,
  Smile,
  BarChart2,
  Calendar,
  Sparkles,
  X,
  Palette,
  Image as ImageIcon,
} from 'lucide-react';

interface MessageInputProps {
  onOpenPollModal: () => void;
  onOpenEventModal: () => void;
  onOpenWhiteboardModal: () => void;
}

const COMMON_EMOJIS = ['😊', '😂', '🔥', '🚀', '👍', '❤️', '🎉', '💡', '💯', '🙌', '🤖', '✨'];

async function compressImageToDataUrl(file: File, maxDim = 900, quality = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas unavailable'));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read image'));
    };
    img.src = objectUrl;
  });
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onOpenPollModal,
  onOpenEventModal,
  onOpenWhiteboardModal,
}) => {
  const { sendMessage, callGroupBot, activeChannel } = useApp();
  const [text, setText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!text.trim()) return;

    const current = text.trim();
    setText('');
    setShowEmojiPicker(false);
    setShowAttachmentMenu(false);

    if (current.toLowerCase().includes('@groupbot')) {
      const prompt = current.replace(/@groupbot/gi, '').trim();
      callGroupBot(prompt || 'Hello GroupBot! Introduce yourself to the group.');
    } else {
      sendMessage({ type: 'text', text: current });
    }
  };

  const startRecording = () => {
    setIsRecordingVoice(true);
    setRecordingSeconds(0);
    timerRef.current = window.setInterval(() => {
      setRecordingSeconds((prev) => prev + 1);
    }, 1000);
  };

  const stopAndSendRecording = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setIsRecordingVoice(false);
    if (recordingSeconds > 0) {
      sendMessage({
        type: 'voice',
        text: '🎤 Voice note',
        audioDuration: recordingSeconds,
      });
    }
    setRecordingSeconds(0);
  };

  const cancelRecording = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setIsRecordingVoice(false);
    setRecordingSeconds(0);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setShowAttachmentMenu(false);

    if (file.type.startsWith('image/')) {
      try {
        const compressed = await compressImageToDataUrl(file);
        await sendMessage({
          type: 'image',
          mediaUrl: compressed,
          mediaName: file.name,
          mediaSize: (file.size / 1024).toFixed(0) + ' KB',
          text: `Shared ${file.name}`,
        });
      } catch {
        // fallback handled silently
      }
      return;
    }

    await sendMessage({
      type: 'document',
      mediaName: file.name,
      mediaSize: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      text: `Shared file: ${file.name}`,
    });
  };

  return (
    <div className="p-3 bg-zinc-900 border-t border-zinc-800 shrink-0 relative">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        className="hidden"
        accept="image/*,.pdf,.doc,.docx"
      />

      {showAttachmentMenu && (
        <div className="absolute left-4 bottom-16 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-2 grid grid-cols-4 gap-2 z-30">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-950 text-indigo-400 flex items-center justify-center">
              <ImageIcon className="w-5 h-5" />
            </div>
            <span className="text-[10px]">Photo/File</span>
          </button>

          <button
            onClick={() => {
              setShowAttachmentMenu(false);
              onOpenPollModal();
            }}
            className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-purple-950 text-purple-400 flex items-center justify-center">
              <BarChart2 className="w-5 h-5" />
            </div>
            <span className="text-[10px]">Poll</span>
          </button>

          <button
            onClick={() => {
              setShowAttachmentMenu(false);
              onOpenEventModal();
            }}
            className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-950 text-emerald-400 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <span className="text-[10px]">Event</span>
          </button>

          <button
            onClick={() => {
              setShowAttachmentMenu(false);
              onOpenWhiteboardModal();
            }}
            className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-950 text-amber-400 flex items-center justify-center">
              <Palette className="w-5 h-5" />
            </div>
            <span className="text-[10px]">Whiteboard</span>
          </button>
        </div>
      )}

      {showEmojiPicker && (
        <div className="absolute left-12 bottom-16 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-3 grid grid-cols-6 gap-2 z-30">
          {COMMON_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => {
                setText((prev) => prev + ' ' + emoji);
                setShowEmojiPicker(false);
              }}
              className="p-2 hover:bg-zinc-800 rounded-xl text-lg transition-transform hover:scale-125"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {isRecordingVoice ? (
        <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-950 border border-red-900/60 rounded-2xl">
          <div className="flex items-center gap-3 text-red-400 text-xs font-semibold">
            <span className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
            <span>Recording Voice Note... {recordingSeconds}s</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={cancelRecording}
              className="p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
              title="Cancel recording"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              onClick={stopAndSendRecording}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Send Voice
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowAttachmentMenu((prev) => !prev);
              setShowEmojiPicker(false);
            }}
            className={`p-2.5 rounded-xl transition-colors ${
              showAttachmentMenu
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
            title="Attach Photo, Poll, or Event"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setShowEmojiPicker((prev) => !prev);
              setShowAttachmentMenu(false);
            }}
            className="p-2.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors"
            title="Emoji Picker"
          >
            <Smile className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setText((prev) => prev + (prev ? ' ' : '') + '@GroupBot ')}
            className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/60 text-purple-300 border border-purple-800/60 text-[11px] font-medium transition-colors"
            title="Ask AI Bot"
          >
            <Sparkles className="w-3 h-3 text-purple-400" />
            @GroupBot
          </button>

          <input
            type="text"
            maxLength={4000}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Message #${activeChannel?.name || 'general'} or ask @GroupBot...`}
            className="flex-1 px-4 py-2.5 bg-zinc-950 border border-zinc-800/80 rounded-2xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />

          {text.trim() ? (
            <button
              type="submit"
              className="p-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-all active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={startRecording}
              className="p-2.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-all active:scale-95"
              title="Record Voice Note"
            >
              <Mic className="w-4 h-4 text-emerald-400" />
            </button>
          )}
        </form>
      )}
    </div>
  );
};
