import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FolderOpen,
  Image as ImageIcon,
  Video as VideoIcon,
  FileText,
  Link2,
  ExternalLink,
  Download,
} from 'lucide-react';

export const MediaLibrary: React.FC = () => {
  const { activeGroupMessages } = useApp();
  const [tab, setTab] = useState<'photos' | 'videos' | 'documents' | 'links'>('photos');

  // Filter group messages by media type
  const photos = activeGroupMessages.filter((m) => m.type === 'image' && m.mediaUrl);
  const videos = activeGroupMessages.filter((m) => m.type === 'video' && m.mediaUrl);
  const docs = activeGroupMessages.filter((m) => m.type === 'document');

  // Extract links from all messages
  const links = activeGroupMessages
    .filter((m) => m.text && (m.text.includes('http://') || m.text.includes('https://')))
    .map((m) => {
      const match = m.text?.match(/https?:\/\/[^\s]+/);
      return {
        url: match ? match[0] : '',
        senderName: m.senderName,
        createdAt: m.createdAt,
      };
    })
    .filter((l) => l.url !== '');

  return (
    <div className="flex-1 flex flex-col bg-zinc-950 p-6 overflow-y-auto custom-scrollbar">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FolderOpen className="w-5 h-5 text-indigo-400" />
            Group Files & Shared Vault
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Access all media, documents, and links shared in this group community.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 border-b border-zinc-800 pb-2">
        <button
          onClick={() => setTab('photos')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            tab === 'photos'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <ImageIcon className="w-4 h-4" /> Photos ({photos.length})
        </button>

        <button
          onClick={() => setTab('videos')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            tab === 'videos'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <VideoIcon className="w-4 h-4" /> Videos ({videos.length})
        </button>

        <button
          onClick={() => setTab('documents')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            tab === 'documents'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <FileText className="w-4 h-4" /> Documents ({docs.length})
        </button>

        <button
          onClick={() => setTab('links')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            tab === 'links'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
          }`}
        >
          <Link2 className="w-4 h-4" /> Links ({links.length})
        </button>
      </div>

      {/* View Content */}
      {tab === 'photos' && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {photos.length === 0 ? (
            <div className="col-span-full py-12 text-center text-xs text-zinc-500">
              No photo attachments shared yet.
            </div>
          ) : (
            photos.map((msg) => (
              <div
                key={msg.id}
                className="group relative rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 aspect-square shadow-sm"
              >
                <img src={msg.mediaUrl} alt="Photo" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-end text-xs text-white">
                  <p className="font-semibold truncate">{msg.senderName}</p>
                  <p className="text-[10px] text-zinc-400">{new Date(msg.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'videos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {videos.length === 0 ? (
            <div className="col-span-full py-12 text-center text-xs text-zinc-500">
              No video attachments shared yet.
            </div>
          ) : (
            videos.map((msg) => (
              <div key={msg.id} className="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900">
                <video controls src={msg.mediaUrl} className="w-full h-48 object-cover" />
                <div className="p-3 text-xs text-zinc-300 flex items-center justify-between">
                  <span>Uploaded by {msg.senderName}</span>
                  <span className="text-[10px] text-zinc-500">{msg.mediaSize}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'documents' && (
        <div className="space-y-2 max-w-2xl">
          {docs.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-500">
              No document attachments shared yet.
            </div>
          ) : (
            docs.map((msg) => (
              <div
                key={msg.id}
                className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-indigo-950 text-indigo-400 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-zinc-200 text-xs truncate">
                      {msg.mediaName || 'Document.pdf'}
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      Shared by {msg.senderName} • {msg.mediaSize || '1 MB'}
                    </p>
                  </div>
                </div>

                <a
                  href={msg.mediaUrl || '#'}
                  download
                  className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                </a>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'links' && (
        <div className="space-y-2 max-w-2xl">
          {links.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-500">No web links shared yet.</div>
          ) : (
            links.map((link, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-purple-950 text-purple-400 flex items-center justify-center shrink-0">
                    <Link2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-indigo-400 text-xs truncate block hover:underline"
                    >
                      {link.url}
                    </a>
                    <p className="text-[10px] text-zinc-500">Shared by {link.senderName}</p>
                  </div>
                </div>

                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
