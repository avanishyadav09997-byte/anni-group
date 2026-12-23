import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Compass,
  Plus,
  QrCode,
  Bell,
  Settings,
  Users,
  ChevronRight,
  Lock,
  Crown,
  LogOut,
} from 'lucide-react';

interface SidebarProps {
  onOpenCreateModal: () => void;
  onOpenJoinModal: () => void;
  onOpenDiscoverModal: () => void;
  onOpenNotifsModal: () => void;
  onOpenSettingsModal: () => void;
  onOpenProfileModal: () => void;
  onOpenOwnerModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onOpenCreateModal,
  onOpenJoinModal,
  onOpenDiscoverModal,
  onOpenNotifsModal,
  onOpenSettingsModal,
  onOpenProfileModal,
  onOpenOwnerModal,
}) => {
  const {
    appConfig,
    isAppOwner,
    groups,
    activeGroupId,
    setActiveGroupId,
    currentUser,
    notifications,
    logoutUser,
  } = useApp();

  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  return (
    <aside className="w-72 bg-zinc-900 border-r border-zinc-800 flex flex-col h-full shrink-0 select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/40">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-emerald-400 flex items-center justify-center text-xl shadow-md shrink-0">
            {appConfig.icon || '👥'}
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-white text-sm tracking-tight flex items-center gap-1.5 truncate">
              <span className="truncate">{appConfig.appName}</span>
            </h1>
            <p className="text-[11px] text-zinc-400 truncate">{appConfig.tagline}</p>
          </div>
        </div>
      </div>

      {/* Main Actions */}
      <div className="p-3 space-y-1.5 border-b border-zinc-800/80">
        {isAppOwner && (
          <button
            onClick={onOpenOwnerModal}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-amber-950/40 hover:bg-amber-900/40 border border-amber-700/40 text-amber-300 text-xs font-medium transition-all"
          >
            <div className="flex items-center gap-2">
              <Crown className="w-3.5 h-3.5" />
              <span>Customize Your App</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 opacity-70" />
          </button>
        )}

        {!appConfig.inviteOnly && (
          <button
            onClick={onOpenDiscoverModal}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-zinc-800/70 hover:bg-indigo-950/50 border border-zinc-700/50 text-zinc-200 text-xs font-medium transition-all group"
          >
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-indigo-400" />
              <span>Discover Public Groups</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-300" />
          </button>
        )}

        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={onOpenCreateModal}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            New Group
          </button>
          <button
            onClick={onOpenJoinModal}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium border border-zinc-700/60 transition-all"
          >
            <QrCode className="w-3.5 h-3.5 text-emerald-400" />
            Join Code
          </button>
        </div>
      </div>

      {/* Groups List */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1 custom-scrollbar">
        <div className="px-3 pb-1 flex items-center justify-between text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
          <span>My Groups ({groups.length})</span>
          <Users className="w-3.5 h-3.5 text-zinc-500" />
        </div>

        {groups.length === 0 ? (
          <div className="p-4 text-center text-xs text-zinc-500 bg-zinc-950/30 rounded-xl border border-dashed border-zinc-800 my-2">
            No groups yet. Create a group or join using an invite code.
          </div>
        ) : (
          groups.map((group) => {
            const isActive = group.id === activeGroupId;
            const memberCount = group.members.length > 0 ? group.members.length : group.memberCount;

            return (
              <button
                key={group.id}
                onClick={() => setActiveGroupId(group.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left group ${
                  isActive
                    ? 'bg-zinc-800 text-white font-medium border border-zinc-700/80 shadow-sm'
                    : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                    isActive
                      ? 'bg-indigo-600/30 text-indigo-300'
                      : 'bg-zinc-950 border border-zinc-800'
                  }`}
                >
                  {group.icon || '👥'}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-xs truncate font-medium group-hover:text-white">
                      {group.name}
                    </p>
                    {group.isPublic ? (
                      <span className="text-[9px] px-1.5 py-0.5 bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 rounded shrink-0">
                        Public
                      </span>
                    ) : (
                      <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-[10px] text-zinc-400 truncate mt-0.5">
                    #{group.channels[0]?.name || 'general'} • {memberCount}{' '}
                    {memberCount === 1 ? 'member' : 'members'}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* User Footer & Quick Actions */}
      <div className="p-3 border-t border-zinc-800 bg-zinc-950/60 space-y-2">
        <div className="flex items-center justify-between">
          <button
            onClick={onOpenNotifsModal}
            className="relative p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-indigo-500" />
            )}
          </button>

          <button
            onClick={onOpenSettingsModal}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            title="Settings & Privacy"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            onClick={logoutUser}
            className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-red-400 px-2 py-1 rounded-lg hover:bg-red-950/30 transition-colors"
            title="Sign out"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>

        <button
          onClick={onOpenProfileModal}
          className="w-full flex items-center gap-3 p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 cursor-pointer transition-all text-left"
        >
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-8 h-8 rounded-full object-cover border border-indigo-500/50 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-zinc-100 truncate flex items-center gap-1.5">
              <span className="truncate">{currentUser.name}</span>
              {isAppOwner && <Crown className="w-3 h-3 text-amber-400 shrink-0" />}
            </p>
            <p className="text-[10px] text-zinc-400 truncate">
              {isAppOwner ? 'App Owner • Edit Profile' : 'Connected • Edit Profile'}
            </p>
          </div>
        </button>
      </div>
    </aside>
  );
};
