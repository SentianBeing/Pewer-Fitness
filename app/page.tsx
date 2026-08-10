'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { BottomNav, TabType } from '@/components/BottomNav';
import { WorkoutLogger } from '@/components/WorkoutLogger';
import { DailySplitsManager } from '@/components/DailySplitsManager';
import { CalendarView } from '@/components/CalendarView';
import { ProgressDashboard } from '@/components/ProgressDashboard';
import { SupabaseGuide } from '@/components/SupabaseGuide';
import { ProfileModal } from '@/components/ProfileModal';
import { NotificationsModal } from '@/components/NotificationsModal';
import { SplashScreen } from '@/components/SplashScreen';
import { SupabaseConfig } from '@/types/workout';
import { testSupabaseConnection } from '@/lib/supabase';
import { WorkoutStore } from '@/lib/storage';

const CONFIG_STORAGE_KEY = 'po_tracker_supabase_config';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('workout');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isNotificationsModalOpen, setIsNotificationsModalOpen] = useState(false);
  const [supabaseConfig, setSupabaseConfig] = useState<SupabaseConfig>({
    url: '',
    anonKey: '',
    isConnected: false,
  });

  // Load saved Supabase config or check environment variables
  useEffect(() => {
    const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const envKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

    let urlToUse = envUrl;
    let keyToUse = envKey;

    try {
      const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.url) urlToUse = parsed.url;
        if (parsed.anonKey) keyToUse = parsed.anonKey;
      }
    } catch {}

    if (urlToUse && keyToUse && !urlToUse.includes('your-project-ref')) {
      testSupabaseConnection(urlToUse, keyToUse).then((res) => {
        setSupabaseConfig({
          url: urlToUse,
          anonKey: keyToUse,
          isConnected: res.success,
        });
      });
    }
  }, []);

  const handleUpdateSupabaseConfig = (url: string, anonKey: string) => {
    const updated: SupabaseConfig = {
      url,
      anonKey,
      isConnected: true,
      lastSyncedAt: new Date().toISOString(),
    };
    setSupabaseConfig(updated);
    try {
      localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  const handleManualSync = async () => {
    if (!supabaseConfig.isConnected) {
      setIsProfileModalOpen(true);
      return;
    }

    setIsSyncing(true);
    try {
      const workouts = WorkoutStore.getWorkouts();
      // Sync all workouts to Supabase sequentially
      for (const w of workouts) {
        WorkoutStore.saveWorkout(w);
      }
      setTimeout(() => {
        setIsSyncing(false);
      }, 1000);
    } catch (err) {
      console.warn('Manual sync error:', err);
      setIsSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4FA] text-zinc-950 font-sans selection:bg-[#B3A1FF] selection:text-zinc-900 flex flex-col">
      {/* Splash Screen on load / refresh */}
      <SplashScreen />

      {/* Navbar Header */}
      <Navbar
        supabaseConfig={supabaseConfig}
        onOpenSupabaseModal={() => setIsProfileModalOpen(true)}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        onOpenNotificationsModal={() => setIsNotificationsModalOpen(true)}
        onSync={handleManualSync}
        isSyncing={isSyncing}
        unreadNotificationsCount={2}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 pt-3 pb-28">
        {activeTab === 'workout' && (
          <WorkoutLogger onWorkoutCompleted={() => setActiveTab('calendar')} />
        )}

        {activeTab === 'splits' && <DailySplitsManager />}

        {activeTab === 'calendar' && <CalendarView />}

        {activeTab === 'progress' && <ProgressDashboard />}

        {activeTab === 'supabase' && (
          <SupabaseGuide
            config={supabaseConfig}
            onUpdateConfig={handleUpdateSupabaseConfig}
            onSyncNow={handleManualSync}
          />
        )}
      </main>

      {/* Modals */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        config={supabaseConfig}
        onUpdateConfig={handleUpdateSupabaseConfig}
        onSyncNow={handleManualSync}
      />

      <NotificationsModal
        isOpen={isNotificationsModalOpen}
        onClose={() => setIsNotificationsModalOpen(false)}
        onOpenSupabaseSetup={() => setIsProfileModalOpen(true)}
      />

      {/* Bento Grid Status Footer Bar */}
      <footer className="hidden sm:block border-t border-zinc-200/80 bg-white py-2.5 px-4 mb-16">
        <div className="max-w-5xl mx-auto flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-400">
          <div className="flex items-center space-x-4">
            <span className="text-[#8B72FF]">PEWER v2.5</span>
            <span>•</span>
            <span className="text-zinc-700">
              DB STATUS: {supabaseConfig.isConnected ? 'SUPABASE LIVE' : 'LOCAL CACHE'}
            </span>
            <span>•</span>
            <span className="text-zinc-500">DEVELOPED BY KARTHIK ❤️</span>
          </div>
          <div className="flex items-center space-x-3 text-zinc-700 font-bold">
            <span className="px-2.5 py-0.5 border border-zinc-200 bg-[#F4F0FF] text-[#6E4DFF] rounded-full">A MINIMAL PROGRESS TRACKER</span>
          </div>
        </div>
      </footer>

      {/* Fixed Mobile Bottom Navigation */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={(tab) => setActiveTab(tab)}
      />
    </div>
  );
}
