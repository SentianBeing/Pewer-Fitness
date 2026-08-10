'use client';

import React, { useState } from 'react';
import { Bell, Database, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { SupabaseConfig } from '@/types/workout';

interface NavbarProps {
  supabaseConfig: SupabaseConfig;
  onOpenSupabaseModal: () => void;
  onOpenProfileModal: () => void;
  onOpenNotificationsModal: () => void;
  onSync: () => void;
  isSyncing?: boolean;
  unreadNotificationsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  supabaseConfig,
  onOpenSupabaseModal,
  onOpenProfileModal,
  onOpenNotificationsModal,
  onSync,
  isSyncing = false,
  unreadNotificationsCount = 2,
}) => {
  const [formattedDate] = useState<string>(() => {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    };
    return now.toLocaleDateString('en-US', options);
  });

  return (
    <header className="w-full max-w-2xl mx-auto px-4 pt-5 pb-2">
      <div className="flex items-center justify-between">
        {/* Profile Avatar & Greeting (Clickable to open Profile & Auth Modal) */}
        <button
          id="profile-header-btn"
          onClick={onOpenProfileModal}
          className="flex items-center space-x-3 text-left group transition-transform active:scale-98"
          title="Open Profile & Google Account Settings"
        >
          <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#B3A1FF] to-[#A1EA96] p-0.5 shadow-sm group-hover:shadow-md transition-shadow">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-bold text-zinc-800 text-sm overflow-hidden">
              <span className="bg-[#B3A1FF] text-zinc-950 w-full h-full flex items-center justify-center font-black">
                K
              </span>
            </div>
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-extrabold text-zinc-900 tracking-tight flex items-center space-x-1.5 leading-snug group-hover:text-[#6E4DFF] transition-colors">
              <span>Hi, Karthik</span>
              <span className="text-base">👋</span>
            </h1>
            <p className="text-xs font-semibold text-zinc-400">
              {formattedDate || 'Today'}
            </p>
          </div>
        </button>

        {/* Action Controls: Database Status & Notification Bell */}
        <div className="flex items-center space-x-2">
          {/* Supabase status badge */}
          <button
            id="supabase-status-pill"
            onClick={onOpenProfileModal}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all active:scale-95 ${
              supabaseConfig.isConnected
                ? 'bg-[#EAF9E7] text-[#2B8220] border border-[#A1EA96]/60'
                : 'bg-[#F2EFFF] text-[#6E4DFF] border border-[#B3A1FF]/40'
            }`}
            title="Database Configuration & Endpoint"
          >
            <Database className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {supabaseConfig.isConnected ? 'Connected' : 'DB Config'}
            </span>
            {supabaseConfig.isConnected ? (
              <CheckCircle2 className="w-3 h-3 text-[#2B8220]" />
            ) : (
              <AlertCircle className="w-3 h-3 text-[#6E4DFF]" />
            )}
          </button>

          {/* Sync Button */}
          {supabaseConfig.isConnected && (
            <button
              id="sync-now-button"
              onClick={onSync}
              disabled={isSyncing}
              className="w-9 h-9 rounded-full bg-white border border-zinc-200/80 hover:bg-zinc-50 text-zinc-700 flex items-center justify-center transition-all active:scale-95 shadow-sm disabled:opacity-50"
              title="Sync with Supabase"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            </button>
          )}

          {/* Notification Bell Button (Clickable to open Notifications & Reminders) */}
          <button
            id="notification-bell-btn"
            onClick={onOpenNotificationsModal}
            className="relative w-9 h-9 rounded-full bg-white border border-zinc-200/80 hover:bg-zinc-50 text-zinc-800 flex items-center justify-center transition-all active:scale-95 shadow-sm"
            title="Workout Reminders & Notifications"
          >
            <Bell className="w-4 h-4 fill-zinc-800 text-zinc-800" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-white" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
