'use client';

import React, { useState, useEffect } from 'react';
import { Database, CheckCircle2, AlertCircle, Copy, Check, ExternalLink, RefreshCw, Key, ShieldCheck, Zap } from 'lucide-react';
import { SupabaseConfig } from '@/types/workout';
import { testSupabaseConnection } from '@/lib/supabase';
import { WorkoutStore } from '@/lib/storage';

interface SupabaseGuideProps {
  config: SupabaseConfig;
  onUpdateConfig: (url: string, key: string) => void;
  onSyncNow: () => void;
}

export const SupabaseGuide: React.FC<SupabaseGuideProps> = ({
  config,
  onUpdateConfig,
  onSyncNow,
}) => {
  const [supabaseUrl, setSupabaseUrl] = useState(config.url || '');
  const [anonKey, setAnonKey] = useState(config.anonKey || '');
  const [testResult, setTestResult] = useState<{ success?: boolean; message?: string }>({});
  const [isTesting, setIsTesting] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [sqlContent, setSqlContent] = useState('');

  useEffect(() => {
    // Load raw SQL schema file from public string
    fetch('/lib/supabase_schema.sql')
      .then((res) => res.text())
      .then((text) => setSqlContent(text))
      .catch(() => {
        setSqlContent(DEFAULT_SQL_SCHEMA);
      });
  }, []);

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

  const handleCopySql = () => {
    navigator.clipboard.writeText(sqlContent || DEFAULT_SQL_SCHEMA);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="space-y-6 pb-24 animate-in fade-in">
      {/* Header Banner Card */}
      <div className="bg-zinc-900 text-white p-6 rounded-3xl border border-zinc-800 shadow-[0_4px_25px_rgba(0,0,0,0.08)] space-y-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FF4E18]/20 text-[#FF4E18] flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">
              Supabase Database Setup & Connection
            </h2>
            <p className="text-xs text-zinc-400 font-medium mt-0.5">
              Connect your PostgreSQL database hosted on Supabase for persistent cross-device logs.
            </p>
          </div>
        </div>

        <p className="text-xs text-zinc-300 leading-relaxed font-medium">
          This app is pre-architected with composite indexes (<code className="text-orange-400 font-mono">idx_set_logs_fast_hist</code>) to prioritize sub-2ms queries when fetching past weight and rep logs during workouts.
        </p>

        {/* Connection Status Pill */}
        <div className="pt-1 flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold ${
              config.isConnected
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
            }`}
          >
            {config.isConnected ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Status: Connected to Supabase</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <span>Status: Using Local Storage Fallback</span>
              </>
            )}
          </span>

          <button
            onClick={onSyncNow}
            className="px-4 py-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white border border-zinc-700 transition-colors flex items-center space-x-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Local Logs to Supabase Now</span>
          </button>
        </div>
      </div>

      {/* Step 1: Provide Credentials Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex items-center space-x-2.5 border-b border-zinc-100 pb-3">
          <span className="w-7 h-7 rounded-full bg-orange-50 text-[#FF4E18] font-mono font-bold text-xs flex items-center justify-center">
            1
          </span>
          <h3 className="text-base font-bold text-zinc-900 tracking-tight">
            Provide Supabase Project Credentials
          </h3>
        </div>

        <form onSubmit={handleTestConnection} className="space-y-4">
          <div>
            <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
              Supabase Project URL (<code className="text-zinc-500 font-mono">NEXT_PUBLIC_SUPABASE_URL</code>)
            </label>
            <input
              type="text"
              required
              value={supabaseUrl}
              onChange={(e) => setSupabaseUrl(e.target.value)}
              placeholder="https://your-project-ref.supabase.co"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 border-0 text-xs font-mono font-semibold text-zinc-900 focus:ring-2 focus:ring-orange-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
              Supabase Anon Public Key (<code className="text-zinc-500 font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>)
            </label>
            <input
              type="password"
              required
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 border-0 text-xs font-mono font-semibold text-zinc-900 focus:ring-2 focus:ring-orange-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              disabled={isTesting}
              className="px-5 py-3 rounded-2xl bg-[#FF4E18] hover:bg-orange-600 text-white font-bold text-xs shadow-[0_4px_14px_rgba(255,78,24,0.35)] transition-all active:scale-95 flex items-center justify-center space-x-2"
            >
              {isTesting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4 text-white" />}
              <span>{isTesting ? 'Connecting...' : 'Test & Connect Supabase'}</span>
            </button>

            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold text-[#FF4E18] hover:underline flex items-center justify-center space-x-1"
            >
              <span>Get Keys from Supabase Dashboard</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {testResult.message && (
            <div
              className={`p-3.5 rounded-2xl border font-bold text-xs ${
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

      {/* Step 2: Database Schema & Fast Index SQL Script Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div className="flex items-center space-x-2.5">
            <span className="w-7 h-7 rounded-full bg-orange-50 text-[#FF4E18] font-mono font-bold text-xs flex items-center justify-center">
              2
            </span>
            <h3 className="text-base font-bold text-zinc-900 tracking-tight">
              Run SQL Schema in Supabase SQL Editor
            </h3>
          </div>

          <button
            onClick={handleCopySql}
            className="px-3.5 py-2 rounded-2xl bg-zinc-900 text-white text-xs font-bold flex items-center space-x-1.5 hover:bg-zinc-800 transition-colors"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{isCopied ? 'SQL Copied!' : 'Copy SQL Script'}</span>
          </button>
        </div>

        <p className="text-xs text-zinc-600 font-medium leading-relaxed">
          To prioritize fast retrieval of historical logs, click <strong>&quot;Copy SQL Script&quot;</strong>, open your Supabase project&apos;s <strong>SQL Editor</strong>, paste and run it.
        </p>

        {/* Index Highlights */}
        <div className="bg-orange-50/60 rounded-2xl p-4 border border-orange-100 space-y-2">
          <div className="flex items-center space-x-1.5 text-xs font-bold text-[#FF4E18] uppercase tracking-wider">
            <Zap className="w-4 h-4 fill-[#FF4E18]" />
            <span>Fast Historical Indexes Included in Script:</span>
          </div>
          <ul className="text-xs text-zinc-700 space-y-1 font-mono font-medium pl-5 list-disc">
            <li><strong className="text-zinc-900">idx_set_logs_fast_hist</strong>: (exercise_id, set_number, created_at DESC) - Enables instant set-by-set weight lookup.</li>
            <li><strong className="text-zinc-900">idx_workouts_date_user</strong>: (user_id, workout_date DESC) - Fast calendar rendering.</li>
            <li><strong className="text-zinc-900">get_last_exercise_sets()</strong>: PostgreSQL Stored Procedure for 1-query history fetching.</li>
          </ul>
        </div>

        {/* Code Snippet Box */}
        <div className="relative rounded-2xl bg-zinc-950 text-zinc-200 p-4 font-mono text-xs overflow-x-auto max-h-60 border border-zinc-800">
          <pre>{sqlContent || DEFAULT_SQL_SCHEMA}</pre>
        </div>
      </div>
    </div>
  );
};

const DEFAULT_SQL_SCHEMA = `-- PROGRESSIVE OVERLOAD TRACKER - SUPABASE DATABASE SCHEMA
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS public.workouts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL DEFAULT 'default_user',
    name TEXT NOT NULL,
    split_type TEXT NOT NULL,
    workout_date DATE NOT NULL DEFAULT CURRENT_DATE,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    duration_seconds INTEGER DEFAULT 0,
    total_volume_kg NUMERIC(10,2) DEFAULT 0,
    prs_broken INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.exercise_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workout_id UUID NOT NULL REFERENCES public.workouts(id) ON DELETE CASCADE,
    exercise_id TEXT NOT NULL,
    exercise_name TEXT NOT NULL,
    muscle_group TEXT NOT NULL,
    order_index INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.set_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exercise_log_id UUID NOT NULL REFERENCES public.exercise_logs(id) ON DELETE CASCADE,
    workout_id UUID NOT NULL REFERENCES public.workouts(id) ON DELETE CASCADE,
    exercise_id TEXT NOT NULL,
    set_number INTEGER NOT NULL,
    set_type TEXT NOT NULL DEFAULT 'working',
    weight_kg NUMERIC(6,2) NOT NULL DEFAULT 0,
    reps INTEGER NOT NULL DEFAULT 0,
    rpe NUMERIC(3,1),
    is_completed BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ULTRA FAST HISTORICAL RETRIEVAL INDEX
CREATE INDEX IF NOT EXISTS idx_set_logs_fast_hist 
ON public.set_logs (exercise_id, set_number, created_at DESC);
`;
