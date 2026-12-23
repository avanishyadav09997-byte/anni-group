import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Crown, X, Save, Lock, Globe } from 'lucide-react';

interface OwnerBrandingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ICONS = ['👥', '🏠', '🚀', '⚡', '🤝', '🌟', '💬', '🎯', '🛡️', '🌿', '🔥', '💎'];

export const OwnerBrandingModal: React.FC<OwnerBrandingModalProps> = ({ isOpen, onClose }) => {
  const { appConfig, updateAppConfig, isAppOwner, currentUser } = useApp();
  const [appName, setAppName] = useState(appConfig.appName);
  const [tagline, setTagline] = useState(appConfig.tagline);
  const [welcomeMessage, setWelcomeMessage] = useState(appConfig.welcomeMessage);
  const [icon, setIcon] = useState(appConfig.icon);
  const [ownerName, setOwnerName] = useState(appConfig.ownerName || currentUser.name);
  const [inviteOnly, setInviteOnly] = useState(appConfig.inviteOnly);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setAppName(appConfig.appName);
      setTagline(appConfig.tagline);
      setWelcomeMessage(appConfig.welcomeMessage);
      setIcon(appConfig.icon);
      setOwnerName(appConfig.ownerName || currentUser.name);
      setInviteOnly(appConfig.inviteOnly);
    }
  }, [isOpen, appConfig, currentUser.name]);

  if (!isOpen || !isAppOwner) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName.trim()) return;
    setSaving(true);
    await updateAppConfig({
      appName: appName.trim(),
      tagline: tagline.trim(),
      welcomeMessage: welcomeMessage.trim(),
      icon,
      ownerName: ownerName.trim(),
      inviteOnly,
    });
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl p-6 text-zinc-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-zinc-800">
          <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Customize Your App</h2>
            <p className="text-xs text-zinc-400">
              Brand this app for everyone connected with you. Changes sync live to all members.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">Community Icon</label>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {ICONS.map((emo) => (
                <button
                  key={emo}
                  type="button"
                  onClick={() => setIcon(emo)}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center shrink-0 border transition-all ${
                    icon === emo
                      ? 'bg-indigo-600 border-indigo-400 scale-105'
                      : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  {emo}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">App Name *</label>
              <input
                type="text"
                required
                maxLength={60}
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="e.g. Yadav Circle"
                className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Owner Name</label>
              <input
                type="text"
                maxLength={80}
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Tagline</label>
            <input
              type="text"
              maxLength={120}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Private space for our friends, family & team"
              className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Welcome Message</label>
            <textarea
              rows={3}
              maxLength={500}
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
              className="w-full px-3.5 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {inviteOnly ? (
                <Lock className="w-4 h-4 text-amber-400 shrink-0" />
              ) : (
                <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <div>
                <p className="text-xs font-semibold text-white">
                  {inviteOnly ? 'Invite-Only Mode' : 'Public Discovery Enabled'}
                </p>
                <p className="text-[11px] text-zinc-400">
                  {inviteOnly
                    ? 'Connected people join strictly via your invite codes & links.'
                    : 'Members can browse public groups or use invite codes.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setInviteOnly((prev) => !prev)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 ${
                inviteOnly ? 'bg-amber-600 text-white' : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              {inviteOnly ? 'On' : 'Off'}
            </button>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Community Branding'}
          </button>
        </form>
      </div>
    </div>
  );
};
