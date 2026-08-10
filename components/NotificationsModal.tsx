'use client';

import React, { useState } from 'react';
import { Bell, X, Check, Dumbbell, Flame, Database, Clock, Sparkles, CheckCheck, Trash2 } from 'lucide-react';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'workout' | 'streak' | 'database' | 'tip';
  isRead: boolean;
}

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSupabaseSetup: () => void;
}

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: '1',
    title: '🏋️ Workout Reminder',
    message: 'Time for your daily workout split! Consistency builds progressive overload strength.',
    time: 'Today, 6:00 PM',
    type: 'workout',
    isRead: false,
  },
  {
    id: '2',
    title: '🔥 Streak Saved!',
    message: 'You are on a 4-day workout streak. Keep logging sets to hit your weekly goal.',
    time: '2 hours ago',
    type: 'streak',
    isRead: false,
  },
  {
    id: '3',
    title: '⚡ Supabase Ready',
    message: 'All schemas, SQL scripts, and Google Auth triggers are pre-configured. Connect your endpoint anytime.',
    time: '1 day ago',
    type: 'database',
    isRead: false,
  },
  {
    id: '4',
    title: '💡 Progressive Overload Tip',
    message: 'If you reached 10 reps on your top working set last session, increase weight by 2.5kg today.',
    time: '2 days ago',
    type: 'tip',
    isRead: true,
  },
];

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  onOpenSupabaseSetup,
}) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [remindersEnabled, setRemindersEnabled] = useState(true);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'workout':
        return <Dumbbell className="w-4 h-4 text-[#8B72FF]" />;
      case 'streak':
        return <Flame className="w-4 h-4 text-amber-500" />;
      case 'database':
        return <Database className="w-4 h-4 text-emerald-500" />;
      case 'tip':
        return <Sparkles className="w-4 h-4 text-[#FF4E18]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center sm:items-center p-3 sm:p-4 overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-md bg-white rounded-3xl p-5 sm:p-6 border border-zinc-100 shadow-2xl space-y-4 my-auto animate-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#F0ECFF] text-[#6E4DFF] flex items-center justify-center relative">
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white" />
              )}
            </div>
            <div>
              <h3 className="text-base font-extrabold text-zinc-900 tracking-tight">
                Workout Reminders
              </h3>
              <p className="text-xs font-semibold text-zinc-400">
                {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-2xl text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Daily Reminder Quick Toggle */}
        <div className="bg-zinc-50 p-3.5 rounded-2xl border border-zinc-100 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <Clock className="w-4 h-4 text-[#8B72FF]" />
            <div>
              <span className="text-xs font-bold text-zinc-900 block">Daily Workout Alarm</span>
              <span className="text-[10px] font-semibold text-zinc-400">Remind me every day at 6:00 PM</span>
            </div>
          </div>

          <button
            onClick={() => setRemindersEnabled(!remindersEnabled)}
            className={`w-11 h-6 rounded-full transition-colors p-1 relative flex items-center ${
              remindersEnabled ? 'bg-[#8B72FF]' : 'bg-zinc-300'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform ${
                remindersEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Action Bar */}
        {notifications.length > 0 && (
          <div className="flex items-center justify-between text-xs px-1">
            <button
              onClick={markAllAsRead}
              className="text-xs font-bold text-[#8B72FF] hover:underline flex items-center space-x-1"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>

            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              Recent Alerts
            </span>
          </div>
        )}

        {/* Notification List */}
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {notifications.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <Bell className="w-8 h-8 text-zinc-300 mx-auto" />
              <p className="text-xs font-semibold text-zinc-400">No notifications at the moment.</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => markAsRead(n.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative group ${
                  n.isRead
                    ? 'bg-white border-zinc-100 text-zinc-600'
                    : 'bg-[#F9F8FF] border-[#B3A1FF]/40 text-zinc-900 shadow-xs'
                }`}
              >
                <div className="flex items-start justify-between space-x-2">
                  <div className="flex items-start space-x-2.5">
                    <div className="p-2 rounded-xl bg-white border border-zinc-100 shadow-xs mt-0.5">
                      {getIcon(n.type)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <h4 className="text-xs font-extrabold text-zinc-900">{n.title}</h4>
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-[#8B72FF]" />
                        )}
                      </div>
                      <p className="text-xs font-medium text-zinc-600 mt-1 leading-relaxed">
                        {n.message}
                      </p>
                      <span className="text-[10px] font-bold text-zinc-400 mt-1.5 block">
                        {n.time}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(n.id);
                    }}
                    className="p-1 rounded-lg text-zinc-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Dismiss"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {n.type === 'database' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onClose();
                      onOpenSupabaseSetup();
                    }}
                    className="mt-2.5 w-full py-1.5 rounded-xl bg-[#FF4E18] hover:bg-orange-600 text-white font-bold text-[11px] transition-colors"
                  >
                    Open Supabase Setup
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="pt-2 border-t border-zinc-100 text-center">
          <p className="text-[10px] font-bold text-zinc-400">
            STRENGTH.OS Reminder System • Local & Push Enabled
          </p>
        </div>
      </div>
    </div>
  );
};
