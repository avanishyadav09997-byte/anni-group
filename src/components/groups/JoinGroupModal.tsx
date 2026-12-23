import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { X, QrCode, Link2, CheckCircle2, AlertCircle } from 'lucide-react';

interface JoinGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const JoinGroupModal: React.FC<JoinGroupModalProps> = ({ isOpen, onClose }) => {
  const { joinGroupCode, pendingJoinCode, clearPendingJoinCode } = useApp();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    if (isOpen && pendingJoinCode) {
      setCode(pendingJoinCode);
    }
  }, [isOpen, pendingJoinCode]);

  if (!isOpen) return null;

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!code.trim()) return;

    setJoining(true);
    const result = await joinGroupCode(code);
    setJoining(false);

    if (result.ok) {
      setSuccess(true);
      clearPendingJoinCode();
      setTimeout(() => {
        setSuccess(false);
        setCode('');
        onClose();
      }, 900);
    } else {
      setError(result.error || 'Could not find a group with that code.');
    }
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

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-950/60 text-emerald-400 border border-emerald-800/60 flex items-center justify-center text-xl mb-2">
            <QrCode className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Join Group via Invite Code</h2>
          <p className="text-xs text-zinc-400 mt-1">
            Enter the invite code or paste the full invite link shared with you.
          </p>
        </div>

        {success ? (
          <div className="p-4 bg-emerald-950/60 border border-emerald-800 text-emerald-300 rounded-xl flex items-center justify-center gap-2 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5" />
            Joined group! Opening chat...
          </div>
        ) : (
          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Invite Code or Link
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setError(null);
                  }}
                  placeholder="e.g. TEAM4821 or paste invite link"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 font-mono tracking-wider transition-colors"
                />
                <Link2 className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-950/50 border border-red-900/60 text-red-400 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={joining}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-medium rounded-xl text-sm shadow-md transition-all"
            >
              {joining ? 'Checking invite code...' : 'Join Group'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
