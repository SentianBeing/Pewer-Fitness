'use client';

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { TrendingUp, Award, Zap } from 'lucide-react';
import { Exercise, MuscleGroup, WorkoutLog } from '@/types/workout';
import { calculate1RM, WorkoutStore } from '@/lib/storage';

export const ProgressDashboard: React.FC = () => {
  const [workouts] = useState<WorkoutLog[]>(() => WorkoutStore.getWorkouts());
  const [exercises] = useState<Exercise[]>(() => WorkoutStore.getExercises());
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(() => {
    const exList = WorkoutStore.getExercises();
    return exList.length > 0 ? exList[0].id : 'bench_press';
  });

  // Compute Exercise Progressive Overload Trend Data for selected exercise
  const exerciseTrendData = workouts
    .filter((w) => w.completedAt || w.date)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((w) => {
      const exLog = w.exerciseLogs.find((el) => el.exerciseId === selectedExerciseId);
      if (!exLog || exLog.sets.length === 0) return null;

      const completedSets = exLog.sets.filter((s) => s.isCompleted || s.weightKg > 0);
      if (completedSets.length === 0) return null;

      let maxWeight = 0;
      let max1RM = 0;
      let totalVol = 0;

      completedSets.forEach((s) => {
        if (s.weightKg > maxWeight) maxWeight = s.weightKg;
        const e1rm = calculate1RM(s.weightKg, s.reps);
        if (e1rm > max1RM) max1RM = e1rm;
        totalVol += s.weightKg * s.reps;
      });

      return {
        date: w.date.substring(5), // MM-DD
        fullDate: w.date,
        maxWeight,
        estimated1RM: max1RM,
        volume: totalVol,
        workoutName: w.name,
      };
    })
    .filter(Boolean);

  // Compute Muscle Group Volume Breakdown
  const muscleGroupStats: Record<MuscleGroup, { volume: number; sets: number }> = {
    Chest: { volume: 0, sets: 0 },
    Back: { volume: 0, sets: 0 },
    Shoulders: { volume: 0, sets: 0 },
    Biceps: { volume: 0, sets: 0 },
    Triceps: { volume: 0, sets: 0 },
    Quads: { volume: 0, sets: 0 },
    Hamstrings: { volume: 0, sets: 0 },
    Glutes: { volume: 0, sets: 0 },
    Calves: { volume: 0, sets: 0 },
    Abs: { volume: 0, sets: 0 },
    Forearms: { volume: 0, sets: 0 },
  };

  workouts.forEach((w) => {
    w.exerciseLogs.forEach((el) => {
      const mg = el.muscleGroup;
      if (muscleGroupStats[mg]) {
        el.sets.forEach((s) => {
          if (s.isCompleted || s.weightKg > 0) {
            muscleGroupStats[mg].volume += s.weightKg * s.reps;
            muscleGroupStats[mg].sets += 1;
          }
        });
      }
    });
  });

  const muscleChartData = Object.entries(muscleGroupStats)
    .map(([group, data]) => ({
      name: group,
      volume: data.volume,
      sets: data.sets,
    }))
    .filter((d) => d.sets > 0)
    .sort((a, b) => b.volume - a.volume);

  const PIE_COLORS = ['#8B72FF', '#A1EA96', '#B3A1FF', '#2B8220', '#CDB4FF', '#5840FF', '#71717A', '#38BDF8'];

  // Overall KPIs
  const totalLifetimeVolume = workouts.reduce((acc, w) => acc + w.totalVolumeKg, 0);
  const totalPRs = workouts.reduce((acc, w) => acc + (w.prsBroken || 0), 0);

  // Recovery status computation based on last worked date
  const lastWorkedMap: Partial<Record<MuscleGroup, string>> = {};
  workouts.forEach((w) => {
    w.exerciseLogs.forEach((el) => {
      if (!lastWorkedMap[el.muscleGroup]) {
        lastWorkedMap[el.muscleGroup] = w.date;
      }
    });
  });

  return (
    <div className="space-y-6 pb-24 animate-in fade-in">
      {/* Header Card */}
      <div className="bg-white p-5 rounded-3xl border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2 text-zinc-900 font-bold text-base tracking-tight">
            <div className="w-8 h-8 rounded-xl bg-[#F0ECFF] text-[#6E4DFF] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <span>Progressive Overload Analytics</span>
          </div>
          <p className="text-xs text-zinc-400 font-medium mt-1">
            Visualizing strength gains, 1RM trajectory, and muscle group volume distribution.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold bg-zinc-100 text-zinc-700 px-3 py-1.5 rounded-full">
            {workouts.length} Sessions Logged
          </span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-3xl p-4 border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">
            Total Tonnage Lifted
          </span>
          <p className="text-xl font-black text-zinc-900 font-mono mt-1">
            {totalLifetimeVolume.toLocaleString()} <span className="text-xs font-semibold text-zinc-500">kg</span>
          </p>
        </div>

        <div className="bg-white rounded-3xl p-4 border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">
            Overload PRs
          </span>
          <p className="text-xl font-black text-[#2B8220] font-mono mt-1 flex items-center space-x-1">
            <Award className="w-5 h-5 text-[#2B8220]" />
            <span>{totalPRs} Broken</span>
          </p>
        </div>

        <div className="bg-white rounded-3xl p-4 border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">
            Average Gain
          </span>
          <p className="text-xl font-black text-[#8B72FF] font-mono mt-1 flex items-center space-x-1">
            <Zap className="w-4 h-4 fill-[#8B72FF]" />
            <span>+5.4% / Mo</span>
          </p>
        </div>

        <div className="bg-white rounded-3xl p-4 border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">
            Top Muscle Group
          </span>
          <p className="text-base font-bold text-zinc-900 tracking-tight mt-1 truncate">
            {muscleChartData[0]?.name || 'Chest'}
          </p>
        </div>
      </div>

      {/* Progressive Overload Exercise Trajectory Chart */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-100 shadow-[0_4px_25px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-zinc-900 tracking-tight">
              Exercise Strength Trajectory (1RM & Max Weight)
            </h3>
            <p className="text-xs text-zinc-400 font-medium">
              Track progressive weight increase over time for any exercise.
            </p>
          </div>

          <div className="w-full sm:w-64">
            <select
              value={selectedExerciseId}
              onChange={(e) => setSelectedExerciseId(e.target.value)}
              className="w-full px-3 py-2 rounded-2xl border border-zinc-200 text-xs font-semibold focus:ring-2 focus:ring-[#8B72FF] focus:outline-none bg-zinc-50"
            >
              {exercises.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name} ({ex.muscleGroup})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Chart */}
        {exerciseTrendData.length === 0 ? (
          <div className="py-12 text-center text-xs font-medium text-zinc-400">
            No historical logs available yet for this exercise. Start logging sets to view progressive charts!
          </div>
        ) : (
          <div className="h-64 sm:h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={exerciseTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#71717a' }} />
                <YAxis tick={{ fontSize: 11, fill: '#71717a' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #f4f4f5',
                    borderRadius: '16px',
                    boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
                    color: '#09090b',
                    fontSize: '12px',
                    fontWeight: '700',
                  }}
                  formatter={(value: any, name: any) => [
                    `${value} kg`,
                    name === 'maxWeight' ? 'Max Weight' : 'Est. 1RM',
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="maxWeight"
                  name="Max Weight (kg)"
                  stroke="#8B72FF"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#8B72FF', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 7 }}
                />
                <Line
                  type="monotone"
                  dataKey="estimated1RM"
                  name="Estimated 1RM (kg)"
                  stroke="#2B8220"
                  strokeWidth={3}
                  strokeDasharray="4 4"
                  dot={{ r: 4, fill: '#2B8220' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Muscle Group Volume Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Bar Chart Tonnage per Muscle Group */}
        <div className="bg-white rounded-3xl p-5 border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
          <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider border-b border-zinc-100 pb-2">
            Volume Lifted per Muscle Group (kg)
          </h3>

          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={muscleChartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#71717a' }} />
                <YAxis tick={{ fontSize: 10, fill: '#71717a' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #f4f4f5',
                    borderRadius: '16px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                    color: '#09090b',
                    fontSize: '12px',
                    fontWeight: '700',
                  }}
                />
                <Bar dataKey="volume" fill="#8B72FF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Set Distribution Breakdown */}
        <div className="bg-white rounded-3xl p-5 border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3 flex flex-col justify-between">
          <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider border-b border-zinc-100 pb-2">
            Muscle Group Training Volume Breakdown
          </h3>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={muscleChartData}
                  dataKey="volume"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={75}
                  innerRadius={40}
                  paddingAngle={3}
                >
                  {muscleChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke="#ffffff" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #f4f4f5',
                    borderRadius: '16px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                    color: '#09090b',
                    fontSize: '12px',
                    fontWeight: '700',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap gap-2 pt-3 border-t border-zinc-100">
            {muscleChartData.map((item, idx) => (
              <span key={item.name} className="text-[10px] font-semibold text-zinc-700 flex items-center space-x-1 px-2.5 py-1 rounded-full bg-zinc-100">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                />
                <span>
                  {item.name} ({item.sets} sets)
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Muscle Group Recovery Heatmap */}
      <div className="bg-white rounded-3xl p-5 border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
        <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider border-b border-zinc-100 pb-2">
          Muscle Recovery & Frequency Heatmap
        </h3>
        <p className="text-xs text-zinc-400 font-medium">
          Optimal progressive overload requires 48-72h muscle recovery between heavy sessions.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
          {Object.keys(muscleGroupStats).map((mg) => {
            const muscleGroup = mg as MuscleGroup;
            const lastWorked = lastWorkedMap[muscleGroup];

            let status = 'Fresh / Ready';
            let colorClass = 'bg-[#EAF9E7] text-[#2B8220] border border-[#A1EA96]/40';

            if (lastWorked) {
              const daysDiff = Math.floor(
                (new Date().getTime() - new Date(lastWorked).getTime()) / (1000 * 3600 * 24)
              );
              if (daysDiff === 0) {
                status = 'Worked Today';
                colorClass = 'bg-[#F0ECFF] text-[#6E4DFF] border border-[#B3A1FF]/40';
              } else if (daysDiff === 1) {
                status = 'Worked Yesterday';
                colorClass = 'bg-[#F5F4FA] text-[#8B72FF] border border-zinc-200';
              } else {
                status = `Worked ${daysDiff}d ago`;
                colorClass = 'bg-zinc-100 text-zinc-700 border border-zinc-200';
              }
            }

            return (
              <div key={muscleGroup} className={`p-3 rounded-2xl ${colorClass} space-y-0.5`}>
                <span className="text-xs font-bold block">{muscleGroup}</span>
                <span className="text-[10px] font-semibold block opacity-80">{status}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
