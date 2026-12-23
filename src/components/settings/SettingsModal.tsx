import React from 'react';
import { useApp } from '../../context/AppContext';
import { AppSettings } from '../../types';
import { Settings, Moon, Sun, Globe, EyeOff, Ban, X, LogOut } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { settings, updateSettings, currentUser, logoutUser } = useApp();

  if (!isOpen) return null;

  const isDark = settings.theme === 'dark';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl p-6 text-zinc-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-zinc-800">
          <Settings className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-bold text-white">Settings & Privacy</h2>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isDark ? (
                <Moon className="w-5 h-5 text-indigo-400" />
              ) : (
                <Sun className="w-5 h-5 text-amber-400" />
              )}
              <div>
                <p className="font-bold text-xs text-white">Appearance</p>
                <p className="text-[10px] text-zinc-400">
                  {isDark ? 'Dark Theme' : 'Light Theme'}
                </p>
              </div>
            </div>

            <button
              onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                isDark ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              {isDark ? 'Dark' : 'Light'}
            </button>
          </div>

          <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <EyeOff className="w-4 h-4 text-emerald-400" /> Private Contact Protection
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Your email ({currentUser.email || 'hidden'}) and phone number are strictly private and never shown to other group members.
            </p>
            <button
              onClick={() => updateSettings({ hidePhone: !settings.hidePhone })}
              className={`w-full py-2 rounded-xl text-xs font-medium border transition-colors ${
                settings.hidePhone
                  ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300'
              }`}
            >
              {settings.hidePhone ? 'Phone Number Hidden' : 'Phone Protection Optional'}
            </button>
          </div>

          <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Globe className="w-4 h-4 text-purple-400" /> Preferred Language
            </div>
            <select
              value={settings.language}
              onChange={(e) =>
                updateSettings({ language: e.target.value as AppSettings['language'] })
              }
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="en">English</option>
              <option value="hi">Hindi (हिंदी)</option>
              <option value="es">Spanish (Español)</option>
              <option value="fr">French (Français)</option>
              <option value="de">German (Deutsch)</option>
            </select>
          </div>

          <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Ban className="w-4 h-4 text-red-400" /> Blocked Users
            </div>
            <span className="font-mono text-xs text-zinc-400">
              {settings.blockedUserIds.length} blocked
            </span>
          </div>

          <button
            onClick={() => {
              onClose();
              logoutUser();
            }}
            className="w-full py-2.5 bg-red-950/50 hover:bg-red-900/50 text-red-300 border border-red-900/50 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};
