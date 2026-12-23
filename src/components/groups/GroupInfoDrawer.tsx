import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import QRCode from 'qrcode';
import {
  X,
  QrCode,
  Copy,
  Check,
  Shield,
  UserX,
  Settings,
  LogOut,
  Trash2,
  Users,
  Lock,
  Globe,
} from 'lucide-react';

interface GroupInfoDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenProfile: (userId: string) => void;
}

export const GroupInfoDrawer: React.FC<GroupInfoDrawerProps> = ({
  isOpen,
  onClose,
  onOpenProfile,
}) => {
  const {
    activeGroup,
    currentUser,
    isAppOwner,
    leaveGroup,
    deleteGroup,
    removeMember,
    toggleMemberRole,
    updateGroupSettings,
    addChannel,
  } = useApp();

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isEditingSettings, setIsEditingSettings] = useState(false);

  const [editName, setEditName] = useState(activeGroup?.name || '');
  const [editDesc, setEditDesc] = useState(activeGroup?.description || '');
  const [editPublic, setEditPublic] = useState(activeGroup?.isPublic ?? false);
  const [newChannelName, setNewChannelName] = useState('');

  useEffect(() => {
    if (activeGroup?.inviteLink) {
      QRCode.toDataURL(activeGroup.inviteLink, { width: 200, margin: 1 })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('QR generation error:', err));
    }
  }, [activeGroup?.inviteLink]);

  if (!isOpen || !activeGroup) return null;

  const myMember = activeGroup.members.find((m) => m.userId === currentUser.id);
  const isOwner = activeGroup.ownerId === currentUser.id || isAppOwner;
  const isAdmin = isOwner || myMember?.role === 'admin';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(activeGroup.inviteLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(activeGroup.joinCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateGroupSettings(activeGroup.id, {
      name: editName.trim(),
      description: editDesc.trim(),
      isPublic: editPublic,
    });
    setIsEditingSettings(false);
  };

  const handleAddChannelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;
    await addChannel(activeGroup.id, newChannelName.trim());
    setNewChannelName('');
  };

  return (
    <div className="w-80 bg-zinc-900 border-l border-zinc-800 flex flex-col h-full shrink-0 shadow-2xl z-20 overflow-y-auto custom-scrollbar">
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60 sticky top-0 z-10 backdrop-blur-md">
        <h3 className="font-bold text-white text-sm">Group Info & Invite</h3>
        <button
          onClick={onClose}
          className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-5">
        <div className="flex flex-col items-center text-center p-4 bg-zinc-950 rounded-2xl border border-zinc-800">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 flex items-center justify-center text-3xl mb-2 shadow-md">
            {activeGroup.icon}
          </div>
          <h2 className="font-bold text-white text-base">{activeGroup.name}</h2>
          <p className="text-xs text-zinc-400 mt-1">{activeGroup.description}</p>

          <div className="mt-3 flex items-center gap-2 text-[10px] text-zinc-400">
            <span className="px-2 py-0.5 bg-zinc-800 rounded font-medium flex items-center gap-1">
              {activeGroup.isPublic ? (
                <>
                  <Globe className="w-2.5 h-2.5 text-emerald-400" /> Public
                </>
              ) : (
                <>
                  <Lock className="w-2.5 h-2.5 text-amber-400" /> Invite-Only
                </>
              )}
            </span>
            <span>•</span>
            <span>{activeGroup.members.length || activeGroup.memberCount} members</span>
          </div>
        </div>

        {/* Invite QR Code & Link */}
        <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 space-y-3 text-center">
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-white">
            <QrCode className="w-4 h-4 text-emerald-400" /> Invite Connected People
          </div>
          <p className="text-[11px] text-zinc-400">
            Share this code or link so people can sign in with Google and join this group.
          </p>

          {qrDataUrl && (
            <div className="flex justify-center p-2 bg-white rounded-xl w-36 h-36 mx-auto shadow-md">
              <img src={qrDataUrl} alt="Group QR Code" className="w-full h-full" />
            </div>
          )}

          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between p-2 bg-zinc-900 rounded-xl border border-zinc-800 text-xs">
              <span className="text-zinc-400">Join Code:</span>
              <span className="font-mono text-emerald-400 font-bold">{activeGroup.joinCode}</span>
              <button
                onClick={handleCopyCode}
                className="p-1 text-zinc-400 hover:text-white rounded-md"
                title="Copy code"
              >
                {copiedCode ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <button
              onClick={handleCopyLink}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedLink ? 'Invite Link Copied!' : 'Copy Invite Link'}
            </button>
          </div>
        </div>

        {/* Members List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-zinc-300">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-indigo-400" /> Members ({activeGroup.members.length})
            </span>
          </div>

          <div className="space-y-1.5">
            {activeGroup.members.map((m) => {
              const isMe = m.userId === currentUser.id;
              const canManage = isAdmin && !isMe && m.role !== 'owner';

              return (
                <div
                  key={m.userId}
                  className="p-2 bg-zinc-950 rounded-xl border border-zinc-800/80 flex items-center justify-between"
                >
                  <button
                    onClick={() => onOpenProfile(m.userId)}
                    className="flex items-center gap-2.5 min-w-0 text-left"
                  >
                    <img
                      src={m.user.avatar}
                      alt={m.user.name}
                      className="w-7 h-7 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-zinc-200 truncate">
                        {m.user.name} {isMe && '(You)'}
                      </p>
                      <p className="text-[9px] font-mono text-zinc-500 capitalize">{m.role}</p>
                    </div>
                  </button>

                  {canManage && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => toggleMemberRole(activeGroup.id, m.userId)}
                        className="p-1 text-zinc-400 hover:text-indigo-400"
                        title={m.role === 'admin' ? 'Demote to member' : 'Promote to Admin'}
                      >
                        <Shield className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => removeMember(activeGroup.id, m.userId)}
                        className="p-1 text-zinc-400 hover:text-red-400"
                        title="Remove member"
                      >
                        <UserX className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Admin Controls */}
        {isAdmin && (
          <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 space-y-3">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5 text-indigo-400" /> Group Management
            </h4>

            {isEditingSettings ? (
              <form onSubmit={handleSaveSettings} className="space-y-2">
                <input
                  type="text"
                  maxLength={80}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Group Name"
                  className="w-full px-2.5 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
                />
                <textarea
                  rows={2}
                  maxLength={400}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder="Group Description"
                  className="w-full px-2.5 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white resize-none"
                />
                <div className="flex items-center justify-between text-[11px] text-zinc-300 bg-zinc-900 px-2.5 py-1.5 rounded-lg border border-zinc-800">
                  <span>Visibility</span>
                  <button
                    type="button"
                    onClick={() => setEditPublic((p) => !p)}
                    className="font-semibold text-indigo-400"
                  >
                    {editPublic ? 'Public' : 'Private (Invite-Only)'}
                  </button>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-lg"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingSettings(false)}
                    className="flex-1 py-1.5 bg-zinc-800 text-zinc-300 text-xs font-medium rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={() => {
                  setEditName(activeGroup.name);
                  setEditDesc(activeGroup.description);
                  setEditPublic(activeGroup.isPublic);
                  setIsEditingSettings(true);
                }}
                className="w-full py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-medium rounded-xl border border-zinc-800"
              >
                Edit Group Info & Privacy
              </button>
            )}

            <form
              onSubmit={handleAddChannelSubmit}
              className="flex gap-1.5 pt-2 border-t border-zinc-900"
            >
              <input
                type="text"
                maxLength={32}
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="New #channel..."
                className="flex-1 px-2.5 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-white"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded-lg font-medium"
              >
                + Add
              </button>
            </form>
          </div>
        )}

        {isOwner ? (
          <button
            onClick={async () => {
              await deleteGroup(activeGroup.id);
              onClose();
            }}
            className="w-full py-2.5 bg-red-950/60 hover:bg-red-900/60 text-red-400 border border-red-900/50 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete Group
          </button>
        ) : (
          <button
            onClick={async () => {
              await leaveGroup(activeGroup.id);
              onClose();
            }}
            className="w-full py-2.5 bg-red-950/60 hover:bg-red-900/60 text-red-400 border border-red-900/50 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Leave Group
          </button>
        )}
      </div>
    </div>
  );
};
