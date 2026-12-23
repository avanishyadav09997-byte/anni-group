import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sidebar } from './components/navigation/Sidebar';
import { GroupHeader } from './components/groups/GroupHeader';
import { DiscoverGroups } from './components/groups/DiscoverGroups';
import { ChatArea } from './components/chat/ChatArea';
import { MediaLibrary } from './components/media/MediaLibrary';
import { ToolsView } from './components/tools/ToolsView';
import { ThreadDrawer } from './components/chat/ThreadDrawer';
import { AuthModal } from './components/auth/AuthModal';
import { CreateGroupModal } from './components/groups/CreateGroupModal';
import { JoinGroupModal } from './components/groups/JoinGroupModal';
import { AiSummaryModal } from './components/chat/AiSummaryModal';
import { VoiceRoomModal } from './components/calls/VoiceRoomModal';
import { GroupInfoDrawer } from './components/groups/GroupInfoDrawer';
import { UserProfileModal } from './components/profile/UserProfileModal';
import { NotificationsDrawer } from './components/notifications/NotificationsDrawer';
import { SettingsModal } from './components/settings/SettingsModal';
import { OwnerBrandingModal } from './components/settings/OwnerBrandingModal';
import { Message } from './types';
import { Plus, QrCode, Compass, Crown, CheckCircle2, AlertCircle, X, Loader2 } from 'lucide-react';

const MainLayout: React.FC = () => {
  const {
    authReady,
    isAuthenticated,
    isAppOwner,
    appConfig,
    currentUser,
    activeGroup,
    activeTab,
    setActiveTab,
    isInVoiceRoom,
    toggleVoiceRoom,
    pendingJoinCode,
    toast,
    clearToast,
  } = useApp();

  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [isJoinGroupOpen, setIsJoinGroupOpen] = useState(false);
  const [isDiscoverOpen, setIsDiscoverOpen] = useState(false);
  const [isAiSummaryOpen, setIsAiSummaryOpen] = useState(false);
  const [isGroupInfoOpen, setIsGroupInfoOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isOwnerModalOpen, setIsOwnerModalOpen] = useState(false);
  const [activeProfileUserId, setActiveProfileUserId] = useState<string | null>(null);
  const [activeThreadMessage, setActiveThreadMessage] = useState<Message | null>(null);

  // Auto-open Join modal if signed-in user arrived via ?join=CODE link
  useEffect(() => {
    if (isAuthenticated && pendingJoinCode) {
      setIsJoinGroupOpen(true);
    }
  }, [isAuthenticated, pendingJoinCode]);

  if (!authReady) {
    return (
      <div className="h-screen w-screen bg-zinc-950 flex flex-col items-center justify-center gap-3 text-zinc-400">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
        <p className="text-xs">Connecting...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthModal isOpen={true} />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 font-sans text-zinc-100 antialiased">
      {/* Sidebar Navigation */}
      <Sidebar
        onOpenCreateModal={() => setIsCreateGroupOpen(true)}
        onOpenJoinModal={() => setIsJoinGroupOpen(true)}
        onOpenDiscoverModal={() => setIsDiscoverOpen(true)}
        onOpenNotifsModal={() => setIsNotificationsOpen(true)}
        onOpenSettingsModal={() => setIsSettingsOpen(true)}
        onOpenProfileModal={() => setActiveProfileUserId(currentUser.id)}
        onOpenOwnerModal={() => setIsOwnerModalOpen(true)}
      />

      {/* Main Stage */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        {!activeGroup ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-zinc-950">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-4xl shadow-xl mb-5">
              {appConfig.icon || '👥'}
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Welcome to {appConfig.appName}
            </h1>
            <p className="text-xs text-zinc-400 max-w-md mt-2 leading-relaxed">
              {appConfig.welcomeMessage}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 mt-7">
              <button
                onClick={() => setIsCreateGroupOpen(true)}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg transition-all"
              >
                <Plus className="w-4 h-4" />
                Create Your First Group
              </button>
              <button
                onClick={() => setIsJoinGroupOpen(true)}
                className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold rounded-xl border border-zinc-700 flex items-center gap-2 transition-all"
              >
                <QrCode className="w-4 h-4 text-emerald-400" />
                Join with Invite Code
              </button>
              {!appConfig.inviteOnly && (
                <button
                  onClick={() => setIsDiscoverOpen(true)}
                  className="px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold rounded-xl border border-zinc-800 flex items-center gap-2 transition-all"
                >
                  <Compass className="w-4 h-4 text-indigo-400" />
                  Browse Public Groups
                </button>
              )}
              {isAppOwner && (
                <button
                  onClick={() => setIsOwnerModalOpen(true)}
                  className="px-5 py-2.5 bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 text-xs font-semibold rounded-xl border border-amber-700/40 flex items-center gap-2 transition-all"
                >
                  <Crown className="w-4 h-4" />
                  Customize App Name & Branding
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <GroupHeader
              onToggleInfoDrawer={() => setIsGroupInfoOpen((prev) => !prev)}
              onOpenAiSummary={() => setIsAiSummaryOpen(true)}
              onAddChannelClick={() => setIsGroupInfoOpen(true)}
            />

            <div className="flex-1 flex min-h-0 relative">
              {activeTab === 'chat' && (
                <ChatArea
                  onOpenProfile={(id) => setActiveProfileUserId(id)}
                  onOpenReplyThread={(msg) => setActiveThreadMessage(msg)}
                  onOpenPollModal={() => setActiveTab('tools')}
                  onOpenEventModal={() => setActiveTab('tools')}
                  onOpenWhiteboardModal={() => setActiveTab('tools')}
                />
              )}

              {activeTab === 'media' && <MediaLibrary />}

              {activeTab === 'tools' && <ToolsView />}

              {activeTab === 'members' && (
                <div className="flex-1 flex justify-center bg-zinc-950 p-6 overflow-y-auto">
                  <div className="w-full max-w-2xl space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-bold text-white">
                        {activeGroup.name} Members ({activeGroup.members.length})
                      </h2>
                      <button
                        onClick={() => setIsGroupInfoOpen(true)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        Invite People
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {activeGroup.members.map((m) => (
                        <button
                          key={m.userId}
                          onClick={() => setActiveProfileUserId(m.userId)}
                          className="p-3 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center gap-3 text-left cursor-pointer hover:border-indigo-500/80 transition-colors"
                        >
                          <img
                            src={m.user.avatar}
                            alt={m.user.name}
                            className="w-10 h-10 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-white text-xs truncate">{m.user.name}</p>
                            <p className="text-[10px] text-zinc-500 capitalize">{m.role}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeThreadMessage && (
                <ThreadDrawer
                  parentMessage={activeThreadMessage}
                  onClose={() => setActiveThreadMessage(null)}
                  onOpenProfile={(id) => setActiveProfileUserId(id)}
                />
              )}

              <GroupInfoDrawer
                isOpen={isGroupInfoOpen}
                onClose={() => setIsGroupInfoOpen(false)}
                onOpenProfile={(id) => setActiveProfileUserId(id)}
              />
            </div>
          </>
        )}
      </div>

      {/* Global Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[60] max-w-sm px-4 py-3 rounded-xl border shadow-2xl flex items-center gap-2.5 text-xs font-medium ${
            toast.type === 'success'
              ? 'bg-emerald-950/95 border-emerald-700 text-emerald-200'
              : 'bg-red-950/95 border-red-800 text-red-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button onClick={clearToast} className="opacity-70 hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Modals */}
      <CreateGroupModal
        isOpen={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
      />

      <JoinGroupModal
        isOpen={isJoinGroupOpen}
        onClose={() => setIsJoinGroupOpen(false)}
      />

      <DiscoverGroups
        isOpen={isDiscoverOpen}
        onClose={() => setIsDiscoverOpen(false)}
      />

      <AiSummaryModal
        isOpen={isAiSummaryOpen}
        onClose={() => setIsAiSummaryOpen(false)}
      />

      <VoiceRoomModal
        isOpen={isInVoiceRoom}
        onClose={toggleVoiceRoom}
      />

      <UserProfileModal
        userId={activeProfileUserId}
        isOpen={!!activeProfileUserId}
        onClose={() => setActiveProfileUserId(null)}
      />

      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <OwnerBrandingModal
        isOpen={isOwnerModalOpen}
        onClose={() => setIsOwnerModalOpen(false)}
      />
    </div>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <MainLayout />
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
