import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { User } from '../../types';
import { X, Ban, PhoneOff, Users, Award, Save } from 'lucide-react';

interface UserProfileModalProps {
  userId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  userId,
  isOpen,
  onClose,
}) => {
  const { groups, currentUser, updateProfile, updateSettings, settings, appConfig } = useApp();
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [saving, setSaving] = useState(false);

  const isMe = userId === currentUser.id;

  useEffect(() => {
    if (isOpen && isMe) {
      setEditName(currentUser.name);
      setEditBio(currentUser.bio);
    }
  }, [isOpen, isMe, currentUser.name, currentUser.bio]);

  if (!isOpen || !userId) return null;

  const targetUser: User | undefined = isMe
    ? currentUser
    : groups.flatMap((g) => g.members).find((m) => m.userId === userId)?.user;

  if (!targetUser) return null;

  const isBlocked = settings.blockedUserIds.includes(targetUser.id);
  const sharedGroups = groups.filter((g) =>
    g.members.some((m) => m.userId === targetUser.id)
  );

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile({ name: editName.trim(), bio: editBio.trim() });
    setSaving(false);
    onClose();
  };

  const handleToggleBlock = () => {
    const updatedBlocked = isBlocked
      ? settings.blockedUserIds.filter((id) => id !== targetUser.id)
      : [...settings.blockedUserIds, targetUser.id];
    updateSettings({ blockedUserIds: updatedBlocked });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl p-6 text-zinc-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mb-5">
          <img
            src={targetUser.avatar}
            alt={targetUser.name}
            className="w-20 h-20 rounded-2xl object-cover border-2 border-indigo-500/50 shadow-lg mb-3"
          />
          <h2 className="text-xl font-bold text-white flex items-center gap-1.5">
            {targetUser.name}
            {isMe && <span className="text-xs text-indigo-400 font-normal">(You)</span>}
          </h2>
          {!isMe && (
            <p className="text-xs text-zinc-400 mt-1 max-w-xs">
              {targetUser.bio || 'Connected member'}
            </p>
          )}

          {targetUser.badges && targetUser.badges.length > 0 && (
            <div className="flex flex-wrap gap-1.5 justify-center mt-3">
              {targetUser.badges.map((badge) => (
                <span
                  key={badge}
                  className="px-2 py-0.5 bg-indigo-950/80 text-indigo-300 border border-indigo-800/60 rounded-md text-[10px] font-medium flex items-center gap-1"
                >
                  <Award className="w-3 h-3 text-indigo-400" />
                  {badge}
                </span>
              ))}
            </div>
          )}
        </div>

        {isMe ? (
          <form onSubmit={handleSaveProfile} className="space-y-3 mb-5">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Display Name</label>
              <input
                type="text"
                required
                maxLength={80}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Bio</label>
              <textarea
                rows={2}
                maxLength={300}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        ) : (
          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl mb-4 text-center">
            <p className="text-[11px] text-zinc-400 flex items-center justify-center gap-1.5">
              <PhoneOff className="w-3.5 h-3.5 text-indigo-400" />
              <span>{appConfig.appName} is group-only. Private info stays hidden.</span>
            </p>
          </div>
        )}

        <div className="space-y-2 mb-4">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" /> Shared Groups ({sharedGroups.length})
          </h3>
          <div className="space-y-1.5 max-h-32 overflow-y-auto custom-scrollbar">
            {sharedGroups.length === 0 ? (
              <p className="text-xs text-zinc-500">No shared groups yet.</p>
            ) : (
              sharedGroups.map((g) => (
                <div
                  key={g.id}
                  className="p-2.5 bg-zinc-950 rounded-xl border border-zinc-800/80 flex items-center gap-3 text-xs"
                >
                  <span className="text-lg">{g.icon}</span>
                  <span className="font-semibold text-zinc-200 truncate">{g.name}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {!isMe && (
          <button
            onClick={handleToggleBlock}
            className={`w-full py-2 text-xs font-medium rounded-xl flex items-center justify-center gap-1.5 transition-colors ${
              isBlocked
                ? 'bg-zinc-800 text-zinc-200'
                : 'bg-red-950/60 hover:bg-red-900/60 text-red-400 border border-red-900/50'
            }`}
          >
            <Ban className="w-4 h-4" />
            {isBlocked ? 'Unblock User' : 'Block User'}
          </button>
        )}
      </div>
    </div>
  );
};
