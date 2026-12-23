import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, Users, Lock, Sparkles, AlertCircle, Link2 } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen }) => {
  const { loginWithGoogle, authError, clearAuthError, appConfig, pendingJoinCode } = useApp();
  const [signingIn, setSigningIn] = useState(false);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    clearAuthError();
    setSigningIn(true);
    await loginWithGoogle();
    setSigningIn(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950 p-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl p-8 text-zinc-100">
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center text-4xl shadow-lg mb-4">
            {appConfig.icon || '👥'}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {appConfig.appName || 'Avni group'}
          </h1>
          <p className="text-xs text-indigo-300 font-medium mt-1">
            {appConfig.tagline}
          </p>
          <p className="text-xs text-zinc-400 mt-3 leading-relaxed max-w-xs">
            {appConfig.welcomeMessage}
          </p>
        </div>

        {pendingJoinCode && (
          <div className="mb-5 p-3 rounded-xl bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 text-xs flex items-center gap-2.5">
            <Link2 className="w-4 h-4 shrink-0" />
            <span>
              You were invited with code <strong className="font-mono text-white">{pendingJoinCode}</strong>. Sign in to join your group right away!
            </span>
          </div>
        )}

        <div className="space-y-2.5 mb-6 text-xs text-zinc-300">
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800/80">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Private, invite-only groups synced live across devices</span>
          </div>
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800/80">
            <Users className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>Built for people connected with your community</span>
          </div>
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800/80">
            <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
            <span>Channels, polls, events, shared tasks, notes & AI summary</span>
          </div>
        </div>

        {authError && (
          <div className="mb-4 p-3 bg-red-950/60 border border-red-900/60 text-red-300 rounded-xl text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        <button
          onClick={handleGoogleLogin}
          disabled={signingIn}
          className="w-full py-3.5 px-4 bg-white hover:bg-zinc-100 disabled:opacity-70 text-zinc-900 font-semibold rounded-xl text-sm shadow-lg transition-all flex items-center justify-center gap-3 cursor-pointer"
        >
          {signingIn ? (
            <span className="inline-block w-4 h-4 border-2 border-zinc-400 border-t-zinc-900 rounded-full animate-spin" />
          ) : (
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
          )}
          {signingIn ? 'Signing in...' : 'Continue with Google'}
        </button>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Secured with Google Authentication</span>
        </div>
      </div>
    </div>
  );
};
