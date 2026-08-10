'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Dumbbell, Layers, Calendar, TrendingUp, Database } from 'lucide-react';

export type TabType = 'workout' | 'splits' | 'calendar' | 'progress' | 'supabase';

interface BottomNavProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
  isWorkoutActive?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  isWorkoutActive = false,
}) => {
  const tabs = [
    { id: 'workout' as TabType, label: 'Workout', icon: Dumbbell, badge: isWorkoutActive ? 'LIVE' : undefined },
    { id: 'splits' as TabType, label: 'Splits', icon: Layers },
    { id: 'calendar' as TabType, label: 'Calendar', icon: Calendar },
    { id: 'progress' as TabType, label: 'Progress', icon: TrendingUp },
    { id: 'supabase' as TabType, label: 'Database', icon: Database },
  ];

  return (
    <div className="fixed bottom-5 left-0 right-0 z-40 px-4 pointer-events-none">
      <div className="w-full max-w-2xl mx-auto flex justify-center">
        <nav className="pointer-events-auto w-full bg-white/95 backdrop-blur-xl border border-zinc-200/90 shadow-[0_12px_36px_rgba(0,0,0,0.12)] rounded-full p-1.5 flex items-center justify-between relative">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => onChangeTab(tab.id)}
                className={`relative flex-1 py-2.5 px-2 sm:px-3 rounded-full flex items-center justify-center space-x-1.5 text-xs transition-colors duration-200 select-none ${
                  isActive ? 'text-zinc-950 font-extrabold' : 'text-zinc-400 hover:text-zinc-700 font-semibold'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavTabPill"
                    className="absolute inset-0 bg-[#B3A1FF] rounded-full shadow-sm"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <div className="relative z-10 flex items-center space-x-1.5">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-zinc-950 stroke-[2.5]' : 'text-zinc-400 stroke-[2]'}`} />
                  <span className={`tracking-tight ${isActive ? 'inline' : 'hidden sm:inline'}`}>
                    {tab.label}
                  </span>
                  {tab.badge && (
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8B72FF] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6E4DFF]"></span>
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};



