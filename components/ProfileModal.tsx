'use client';

import React, { useState, useEffect } from 'react';
import {
  User,
  X,
  Database,
  Key,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  LogOut,
  Zap,
  Sparkles,
  Lock,
} from 'lucide-react';
import { SupabaseConfig } from '@/types/workout';
import { testSupabaseConnection, signInWithGoogle, signOutFromSupabase, getCurrentUser } from '@/lib/supabase';
import { User as SupabaseUser } from '@supabase/supabase-js';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: SupabaseConfig;
  onUpdateConfig: (url: string, key: string) => void;
  onSyncNow: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
  onSyncNow,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'supabase_setup' | 'sql_schema'>('profile');
  const [supabaseUrl, setSupabaseUrl] = useState(config.url || '');
  const [anonKey, setAnonKey] = useState(config.anonKey || '');
  const [testResult, setTestResult] = useState<{ success?: boolean; message?: string }>({});
  const [isTesting, setIsTesting] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [sqlContent, setSqlContent] = useState('');
  const [currentUser, setCurrentUser] = useState<SupabaseUser | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/lib/supabase_schema.sql')
      .then((res) => res.text())
      .then((text) => setSqlContent(text))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (config.isConnected) {
      getCurrentUser(config.url, config.anonKey).then((u) => {
        if (u) setCurrentUser(u);
      });
    }
  }, [config]);

  if (!isOpen) return null;

  const handleTestConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabaseUrl || !anonKey) return;

    setIsTesting(true);
    setTestResult({});

    const res = await testSupabaseConnection(supabaseUrl, anonKey);
    setIsTesting(false);
    setTestResult(res);

    if (res.success) {
      onUpdateConfig(supabaseUrl, anonKey);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoggingIn(true);
    setAuthMessage(null);

    // Check if Supabase client is configured
    if (!config.isConnected && (!supabaseUrl || !anonKey)) {
      setIsLoggingIn(false);
      setAuthMessage('Please connect your Supabase Endpoint URL & Key below first to enable live Google Auth!');
      setActiveTab('supabase_setup');
      return;
    }

    const res = await signInWithGoogle(supabaseUrl || config.url, anonKey || config.anonKey);
    setIsLoggingIn(false);

    if (!res.success) {
      setAuthMessage(res.message || 'Google sign-in error. Verify Google provider is enabled in Supabase.');
    }
  };

  const handleSignOut = async () => {
    await signOutFromSupabase(config.url, config.anonKey);
    setCurrentUser(null);
    setAuthMessage('Signed out successfully.');
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(sqlContent);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-xl bg-white rounded-3xl p-5 sm:p-6 border border-zinc-100 shadow-2xl space-y-5 my-auto animate-in zoom-in-95 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#B3A1FF] text-zinc-950 flex items-center justify-center font-black text-lg shadow-sm">
              K
            </div>
            <div>
              <h3 className="text-base font-extrabold text-zinc-900 tracking-tight">
                User Profile & Database Setup
              </h3>
              <p className="text-xs font-semibold text-zinc-400">
                {currentUser?.email ? currentUser.email : 'Karthik • Progressive Overload OS'}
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

        {/* Modal Tab Switcher */}
        <div className="flex bg-zinc-100 p-1 rounded-2xl border border-zinc-200/60 text-xs font-bold">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === 'profile'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            Profile & Auth
          </button>
          <button
            onClick={() => setActiveTab('supabase_setup')}
            className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center space-x-1 ${
              activeTab === 'supabase_setup'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            <Database className="w-3.5 h-3.5 text-[#FF4E18]" />
            <span>Supabase Endpoint</span>
          </button>
          <button
            onClick={() => setActiveTab('sql_schema')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              activeTab === 'sql_schema'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800'
            }`}
          >
            SQL Schemas
          </button>
        </div>

        {/* Tab Content Container */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {/* TAB 1: PROFILE & GOOGLE AUTH */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              {/* Account Status Card */}
              <div className="bg-zinc-50 p-5 rounded-2xl border border-zinc-100 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#8B72FF] to-[#B3A1FF] flex items-center justify-center text-white font-black text-xl shadow-md">
                      {currentUser?.user_metadata?.full_name?.charAt(0) || 'K'}
                    </div>
                    <div>
                      <h4 className="text-base font-extrabold text-zinc-900">
                        {currentUser?.user_metadata?.full_name || 'Karthik'}
                      </h4>
                      <p className="text-xs font-semibold text-zinc-400">
                        {currentUser?.email || 'karthikdude0022@gmail.com'}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      currentUser
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-zinc-200 text-zinc-700'
                    }`}
                  >
                    {currentUser ? 'Google Authenticated' : 'Local Profile'}
                  </span>
                </div>

                {/* Google Sign-In Button */}
                <div className="pt-2 border-t border-zinc-200/60 space-y-2">
                  {!currentUser ? (
                    <button
                      onClick={handleGoogleSignIn}
                      disabled={isLoggingIn}
                      className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-zinc-50 border border-zinc-300 text-zinc-800 font-extrabold text-xs shadow-sm flex items-center justify-center space-x-2.5 transition-all active:scale-98"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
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
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                      </svg>
                      <span>{isLoggingIn ? 'Redirecting to Google OAuth...' : 'Sign in with Google'}</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleSignOut}
                      className="w-full py-3 px-4 rounded-2xl bg-red-50 hover:bg-red-100 text-red-600 font-extrabold text-xs flex items-center justify-center space-x-2 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out from Supabase</span>
                    </button>
                  )}

                  {authMessage && (
                    <p className="text-xs font-bold text-amber-600 bg-amber-50 p-3 rounded-xl border border-amber-200">
                      {authMessage}
                    </p>
                  )}
                </div>
              </div>

              {/* Google OAuth Configuration Guide */}
              <div className="bg-[#F0ECFF] p-4 rounded-2xl border border-[#B3A1FF]/40 space-y-2">
                <div className="flex items-center space-x-2 text-xs font-extrabold text-[#6E4DFF]">
                  <Sparkles className="w-4 h-4" />
                  <span>Google OAuth Pre-Configured</span>
                </div>
                <p className="text-xs text-zinc-700 font-medium leading-relaxed">
                  Once you enter your Supabase Endpoint below, click <strong>&quot;Sign in with Google&quot;</strong>. Ensure Google Provider is turned ON in your Supabase Dashboard under <strong>Authentication &gt; Providers &gt; Google</strong>.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: SUPABASE ENDPOINT CONFIGURATION */}
          {activeTab === 'supabase_setup' && (
            <div className="space-y-4">
              <div className="bg-zinc-900 text-white p-4 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#FF4E18] flex items-center space-x-1.5">
                    <Database className="w-4 h-4" />
                    <span>Cross-Device Cloud Sync Ready</span>
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      config.isConnected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {config.isConnected ? 'Connected' : 'Offline / Local Fallback'}
                  </span>
                </div>
                <p className="text-xs text-zinc-300 font-medium">
                  Paste your Supabase URL and Anon Key below. As soon as you provide it, all workout logs and Google Auth activate instantly!
                </p>
              </div>

              <form onSubmit={handleTestConnection} className="space-y-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                    Supabase Project Endpoint URL (<code className="text-zinc-500">NEXT_PUBLIC_SUPABASE_URL</code>)
                  </label>
                  <input
                    type="text"
                    required
                    value={supabaseUrl}
                    onChange={(e) => setSupabaseUrl(e.target.value)}
                    placeholder="https://your-project-id.supabase.co"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 border-0 text-xs font-mono font-semibold text-zinc-900 focus:ring-2 focus:ring-[#FF4E18] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                    Supabase Anon Public Key (<code className="text-zinc-500">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>)
                  </label>
                  <input
                    type="password"
                    required
                    value={anonKey}
                    onChange={(e) => setAnonKey(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 border-0 text-xs font-mono font-semibold text-zinc-900 focus:ring-2 focus:ring-[#FF4E18] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={isTesting}
                    className="px-5 py-3 rounded-2xl bg-[#FF4E18] hover:bg-orange-600 text-white font-extrabold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center space-x-2"
                  >
                    {isTesting ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <ShieldCheck className="w-4 h-4" />
                    )}
                    <span>{isTesting ? 'Connecting...' : 'Connect Supabase Endpoint'}</span>
                  </button>

                  <a
                    href="https://supabase.com/dashboard"
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-extrabold text-[#FF4E18] hover:underline flex items-center justify-center space-x-1"
                  >
                    <span>Supabase Dashboard</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {testResult.message && (
                  <div
                    className={`p-3 rounded-2xl border font-extrabold text-xs ${
                      testResult.success
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-red-50 text-red-800 border-red-200'
                    }`}
                  >
                    {testResult.message}
                  </div>
                )}
              </form>
            </div>
          )}

          {/* TAB 3: COMPLETE SQL SCHEMAS & TRIGGERS */}
          {activeTab === 'sql_schema' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-zinc-900">
                  SQL Schema & Google Auth Trigger Script
                </span>
                <button
                  onClick={handleCopySql}
                  className="px-3 py-1.5 rounded-xl bg-zinc-900 text-white text-xs font-extrabold flex items-center space-x-1 hover:bg-zinc-800 transition-colors"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Copied!' : 'Copy SQL'}</span>
                </button>
              </div>

              <div className="relative rounded-2xl bg-zinc-950 text-zinc-200 p-4 font-mono text-[11px] leading-relaxed overflow-x-auto max-h-72 border border-zinc-800">
                <pre>{sqlContent}</pre>
              </div>

              <p className="text-[11px] font-semibold text-zinc-500">
                Copy and run this script once in your Supabase SQL Editor. It creates tables for <code className="text-zinc-800 font-bold">workouts</code>, <code className="text-zinc-800 font-bold">set_logs</code>, <code className="text-zinc-800 font-bold">user_profiles</code>, indexes, and Google Auth handlers.
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
          <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wider">
            DB: {config.isConnected ? 'SUPABASE LIVE' : 'LOCAL ENGINE'}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-extrabold text-xs transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
