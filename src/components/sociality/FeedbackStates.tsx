'use client';

import React from 'react';
import { AlertCircle, RefreshCw, Sparkles, X } from 'lucide-react';
import { Button } from '../ui/button';
import { useSociality } from '../SocialityProvider';

export function ToastContainer() {
  const { toasts, dismissToast } = useSociality();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-16 md:top-20 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-6 z-[100] flex flex-col gap-2 w-[92%] max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-lg shadow-2xl border backdrop-blur-md animate-slideDown ${
            toast.type === 'error'
              ? 'bg-[#d9206e]/95 border-[#d9206e]/40 text-white'
              : 'bg-[#079455] border-emerald-400/30 text-white'
          }`}
        >
          <span className="text-sm font-medium tracking-tight">{toast.message}</span>
          <button
            onClick={() => dismissToast(toast.id)}
            className="p-1 rounded-md hover:bg-black/15 transition-colors cursor-pointer"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  icon: Icon = Sparkles,
  title,
  description,
  action,
}: {
  icon?: React.ComponentType<{ className?: string }> | null;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 animate-fadeIn">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-zinc-900/90 border border-zinc-800 flex items-center justify-center text-zinc-400 mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base sm:text-lg font-bold text-white mb-2">{title}</h3>
      <p className="text-xs sm:text-sm text-zinc-400 max-w-xs leading-relaxed mb-6">
        {description}
      </p>
      {action}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl bg-zinc-950 border border-zinc-900 my-4 animate-fadeIn">
      <div className="w-11 h-11 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-3">
        <AlertCircle className="w-5 h-5" />
      </div>
      <p className="text-sm font-medium text-zinc-200 mb-1">Something went wrong</p>
      <p className="text-xs text-zinc-400 max-w-sm mb-5">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="w-3.5 h-3.5" />
          Try Again
        </Button>
      )}
    </div>
  );
}
