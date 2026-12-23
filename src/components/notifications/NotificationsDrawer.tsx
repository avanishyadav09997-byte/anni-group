import React from 'react';
import { useApp } from '../../context/AppContext';
import { Bell, CheckCheck, Trash2, X, MessageSquare, Pin, Calendar, AtSign } from 'lucide-react';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({ isOpen, onClose }) => {
  const { notifications, markNotificationRead, clearNotifications, setActiveGroupId } = useApp();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl p-6 text-zinc-100 flex flex-col max-h-[80vh]">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Notifications</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={clearNotifications}
              className="p-1.5 text-zinc-400 hover:text-red-400 rounded-lg hover:bg-zinc-800 transition-colors"
              title="Clear all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-2 custom-scrollbar">
          {notifications.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-500">
              You are all caught up! No unread notifications.
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => {
                  markNotificationRead(notif.id);
                  setActiveGroupId(notif.groupId);
                  onClose();
                }}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  notif.read
                    ? 'bg-zinc-950 border-zinc-800/60 opacity-70'
                    : 'bg-zinc-900 border-indigo-500/60 shadow-md'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {notif.type === 'mention' && <AtSign className="w-4 h-4 text-indigo-400" />}
                    {notif.type === 'pinned' && <Pin className="w-4 h-4 text-amber-400" />}
                    {notif.type === 'event' && <Calendar className="w-4 h-4 text-emerald-400" />}
                    <h4 className="font-bold text-xs text-white">{notif.title}</h4>
                  </div>
                  <span className="text-[9px] text-zinc-500 font-mono">
                    {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-zinc-300 mt-1">{notif.body}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
