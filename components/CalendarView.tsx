'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Dumbbell, Award, Clock, Trash2, X } from 'lucide-react';
import { WorkoutLog, DailySplit, ExerciseLog, SetLog, SetType } from '@/types/workout';
import { WorkoutStore } from '@/lib/storage';

export const CalendarView: React.FC = () => {
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [workouts, setWorkouts] = useState<WorkoutLog[]>(() => WorkoutStore.getWorkouts());
  const [splits, setSplits] = useState<DailySplit[]>(() => WorkoutStore.getSplits());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  // Retroactive past workout logging modal
  const [isLogPastWorkoutOpen, setIsLogPastWorkoutOpen] = useState(false);
  const [selectedSplitId, setSelectedSplitId] = useState<string>(() => {
    const s = WorkoutStore.getSplits();
    return s.length > 0 ? s[0].id : '';
  });

  const refreshData = useCallback(() => {
    setWorkouts(WorkoutStore.getWorkouts());
    const allSplits = WorkoutStore.getSplits();
    setSplits(allSplits);
    if (allSplits.length > 0 && !selectedSplitId) {
      setSelectedSplitId(allSplits[0].id);
    }
  }, [selectedSplitId]);

  // Helper to format date string YYYY-MM-DD
  const formatYMD = (date: Date) => {
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    const mm = m < 10 ? `0${m}` : `${m}`;
    const dd = d < 10 ? `0${d}` : `${d}`;
    return `${y}-${mm}-${dd}`;
  };

  // Map workout split or name to single letter code
  const getSplitLetter = useCallback((workout: WorkoutLog): string => {
    const text = `${workout.splitType || ''} ${workout.name || ''}`.toLowerCase();
    if (text.includes('leg') || text.includes('quad') || text.includes('hamstring') || text.includes('lower')) return 'L';
    if (text.includes('chest') || text.includes('push') || text.includes('tric') || text.includes('c-')) return 'C';
    if (text.includes('back') || text.includes('bicep') || text.includes('pull') || text.includes('lats') || text.includes('b-')) return 'B';
    if (text.includes('shoulder') || text.includes('delt') || text.includes('s-')) return 'S';
    if (text.includes('arm')) return 'A';
    if (text.includes('full')) return 'F';
    
    if (workout.splitType && workout.splitType.trim().length > 0) {
      return workout.splitType.trim().charAt(0).toUpperCase();
    }
    return workout.name ? workout.name.trim().charAt(0).toUpperCase() : 'W';
  }, []);

  // Compute 7-day week based on currentDate
  const weekDays = useMemo(() => {
    const d = new Date(currentDate);
    const dayOfWeek = d.getDay(); // 0 = Sun
    const sunday = new Date(d);
    sunday.setDate(d.getDate() - dayOfWeek);

    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(sunday);
      day.setDate(sunday.getDate() + i);
      days.push(day);
    }
    return days;
  }, [currentDate]);

  // Count workouts completed in current week
  const weekCompletedCount = useMemo(() => {
    const weekYMDs = new Set(weekDays.map((d) => formatYMD(d)));
    return workouts.filter((w) => weekYMDs.has(w.date)).length;
  }, [weekDays, workouts]);

  // Month navigation
  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Week navigation
  const prevWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 7);
    setCurrentDate(d);
  };

  const nextWeek = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 7);
    setCurrentDate(d);
  };

  // Calendar month calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNamesShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Workouts on selected date
  const selectedDayWorkouts = workouts.filter((w) => w.date === selectedDateStr);

  // Retroactively log past workout
  const handleLogPastWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    const split = splits.find((s) => s.id === selectedSplitId) || splits[0];
    if (!split) return;

    const initialExerciseLogs: ExerciseLog[] = split.exercises.map((ex, idx) => {
      const sets: SetLog[] = [1, 2, 3].map((setNum) => ({
        id: `past_set_${Date.now()}_${idx}_${setNum}`,
        setNumber: setNum,
        setType: 'working' as SetType,
        weightKg: 60,
        reps: 10,
        isCompleted: true,
      }));

      return {
        id: `past_el_${Date.now()}_${idx}`,
        exerciseId: ex.id,
        exerciseName: ex.name,
        muscleGroup: ex.muscleGroup,
        sets,
      };
    });

    const totalVol = initialExerciseLogs.reduce(
      (acc, el) => acc + el.sets.reduce((sAcc, s) => sAcc + s.weightKg * s.reps, 0),
      0
    );

    const pastWorkout: WorkoutLog = {
      id: `past_w_${Date.now()}`,
      name: split.name,
      splitType: split.type,
      date: selectedDateStr,
      startedAt: `${selectedDateStr}T10:00:00.000Z`,
      completedAt: `${selectedDateStr}T11:00:00.000Z`,
      durationSeconds: 3600,
      totalVolumeKg: totalVol,
      exerciseLogs: initialExerciseLogs,
      prsBroken: 1,
    };

    WorkoutStore.saveWorkout(pastWorkout);
    refreshData();
    setIsLogPastWorkoutOpen(false);
  };

  const handleDeleteWorkout = (id: string) => {
    WorkoutStore.deleteWorkout(id);
    refreshData();
  };

  // Helper to format nice readable date header
  const getFormattedSelectedDate = () => {
    const [y, m, d] = selectedDateStr.split('-').map(Number);
    if (!y || !m || !d) return selectedDateStr;
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6 pb-24 animate-in fade-in">
      {/* Top Bar Navigation & Actions */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center space-x-2 text-zinc-900 font-bold text-base tracking-tight">
          <div className="w-8 h-8 rounded-xl bg-[#F0ECFF] text-[#6E4DFF] flex items-center justify-center">
            <CalendarIcon className="w-4 h-4" />
          </div>
          <span>Workout Calendar</span>
        </div>

        <div className="flex items-center space-x-2">
          {/* Week / Month View Switcher Pill */}
          <div className="inline-flex p-1 bg-white rounded-2xl border border-zinc-200/80 text-xs font-bold shadow-xs">
            <button
              id="toggle-week-view"
              onClick={() => setViewMode('week')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                viewMode === 'week'
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              Week
            </button>
            <button
              id="toggle-month-view"
              onClick={() => setViewMode('month')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                viewMode === 'month'
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              Month
            </button>
          </div>

          <button
            id="log-past-workout-btn"
            onClick={() => setIsLogPastWorkoutOpen(true)}
            className="px-3.5 py-2 rounded-2xl bg-[#8B72FF] hover:bg-[#785BFF] text-white font-bold text-xs flex items-center space-x-1.5 shadow-[0_4px_14px_rgba(139,114,255,0.3)] transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Log Past</span>
          </button>
        </div>
      </div>

      {/* Main Calendar Card (Minimal Design Matching Reference Image) */}
      <div className="bg-white rounded-[28px] p-6 sm:p-7 border border-zinc-100 shadow-[0_4px_25px_rgba(0,0,0,0.03)] space-y-6">
        {/* Header: Month Year & Slider Arrows in Section */}
        <div className="flex items-center justify-between">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
            {viewMode === 'week'
              ? `${monthNames[weekDays[3].getMonth()]} ${weekDays[3].getFullYear()}`
              : `${monthNames[month]} ${year}`}
          </h2>

          {/* Slider Arrows (Embedded in Calendar Section) */}
          <div className="flex items-center space-x-2">
            <button
              onClick={viewMode === 'week' ? prevWeek : prevMonth}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F6F6F8] hover:bg-zinc-200/80 text-zinc-800 flex items-center justify-center transition-colors active:scale-95"
              title="Previous"
            >
              <ChevronLeft className="w-4 h-4 text-zinc-800" />
            </button>
            <button
              onClick={viewMode === 'week' ? nextWeek : nextMonth}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#F6F6F8] hover:bg-zinc-200/80 text-zinc-800 flex items-center justify-center transition-colors active:scale-95"
              title="Next"
            >
              <ChevronRight className="w-4 h-4 text-zinc-800" />
            </button>
          </div>
        </div>

        {/* ================= WEEK VIEW (100% MATCHING REFERENCE PILL DESIGN) ================= */}
        {viewMode === 'week' && (
          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center items-center pt-2 pb-1">
            {weekDays.map((dateObj) => {
              const ymd = formatYMD(dateObj);
              const dayWorkouts = workouts.filter((w) => w.date === ymd);
              const isSelected = selectedDateStr === ymd;
              const dayLetter = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][dateObj.getDay()];
              const dayNum = dateObj.getDate();
              const formattedDayNum = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;

              return (
                <button
                  key={ymd}
                  onClick={() => setSelectedDateStr(ymd)}
                  className={`group flex flex-col items-center justify-center transition-all cursor-pointer select-none ${
                    isSelected
                      ? 'bg-[#DDD3FF] text-zinc-950 rounded-full py-3 sm:py-3.5 px-1.5 shadow-xs'
                      : 'hover:bg-zinc-50 rounded-full py-3 sm:py-3.5 px-1.5'
                  }`}
                >
                  {/* Single Letter Day Header */}
                  <span
                    className={`text-xs sm:text-sm font-medium mb-1.5 ${
                      isSelected ? 'text-zinc-600 font-semibold' : 'text-zinc-400'
                    }`}
                  >
                    {dayLetter}
                  </span>

                  {/* 2-Digit Date Number */}
                  <span
                    className={`text-base sm:text-lg tracking-tight ${
                      isSelected ? 'text-zinc-950 font-black' : 'text-zinc-900 font-bold'
                    }`}
                  >
                    {formattedDayNum}
                  </span>

                  {/* Workout Indicator Dot (Only for non-selected days with workouts) */}
                  {!isSelected && dayWorkouts.length > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8B72FF] mt-1.5" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* ================= FULL MONTH VIEW ================= */}
        {viewMode === 'month' && (
          <div className="space-y-3 pt-2">
            {/* Days Header */}
            <div className="grid grid-cols-7 text-center text-xs font-medium text-zinc-400">
              <span>S</span>
              <span>M</span>
              <span>T</span>
              <span>W</span>
              <span>T</span>
              <span>F</span>
              <span>S</span>
            </div>

            {/* Month Grid */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {/* Empty leading cells */}
              {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                <div
                  key={`empty_${idx}`}
                  className="h-12 sm:h-14 rounded-2xl bg-zinc-50/50 opacity-40"
                />
              ))}

              {/* Days */}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const dateObj = new Date(year, month, dayNum);
                const ymd = formatYMD(dateObj);
                const dayWorkouts = workouts.filter((w) => w.date === ymd);
                const isSelected = selectedDateStr === ymd;
                const formattedDayNum = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;

                return (
                  <button
                    key={ymd}
                    onClick={() => setSelectedDateStr(ymd)}
                    className={`h-12 sm:h-14 rounded-2xl flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-[#DDD3FF] text-zinc-950 font-black shadow-xs'
                        : dayWorkouts.length > 0
                        ? 'bg-[#F0ECFF] text-zinc-900 font-bold'
                        : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-800 font-medium'
                    }`}
                  >
                    <span className="text-sm">{formattedDayNum}</span>
                    {dayWorkouts.length > 0 && !isSelected && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#8B72FF] mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ================= SELECTED DATE HISTORY & OVERVIEW ================= */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div>
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
              Selected Date Workout Log
            </span>
            <h3 className="text-base font-extrabold text-zinc-900 mt-0.5">
              {getFormattedSelectedDate()}
            </h3>
          </div>

          <button
            onClick={() => setIsLogPastWorkoutOpen(true)}
            className="text-xs font-bold text-[#8B72FF] hover:underline"
          >
            + Add Workout
          </button>
        </div>

        {selectedDayWorkouts.length === 0 ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center mx-auto">
              <Dumbbell className="w-6 h-6" />
            </div>
            <p className="text-xs text-zinc-400 font-medium">No workout recorded for this date.</p>
            <button
              onClick={() => setIsLogPastWorkoutOpen(true)}
              className="px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold transition-all"
            >
              Log Session for {selectedDateStr}
            </button>
          </div>
        ) : (
          selectedDayWorkouts.map((w) => {
            return (
              <div
                key={w.id}
                className="bg-zinc-50 rounded-2xl p-4 sm:p-5 border border-zinc-100 space-y-4"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F0ECFF] text-[#6E4DFF]">
                      {w.splitType} Split
                    </span>
                    <h4 className="text-base font-extrabold text-zinc-900 mt-1">
                      {w.name}
                    </h4>
                  </div>

                  <button
                    onClick={() => handleDeleteWorkout(w.id)}
                    className="p-1.5 rounded-xl text-zinc-400 hover:text-red-600 transition-colors"
                    title="Delete Workout Log"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Key Summary Stats Bar */}
                <div className="grid grid-cols-3 gap-2 text-center bg-white p-3 rounded-2xl border border-zinc-100">
                  <div>
                    <span className="text-[10px] font-semibold text-zinc-400 block uppercase">
                      Duration
                    </span>
                    <span className="text-xs font-black text-zinc-800 font-mono flex items-center justify-center space-x-1 mt-0.5">
                      <Clock className="w-3 h-3 text-zinc-400" />
                      <span>{Math.round(w.durationSeconds / 60)}m</span>
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold text-zinc-400 block uppercase">
                      Total Tonnage
                    </span>
                    <span className="text-xs font-black text-zinc-800 font-mono flex items-center justify-center space-x-1 mt-0.5">
                      <Dumbbell className="w-3 h-3 text-zinc-400" />
                      <span>{w.totalVolumeKg.toLocaleString()} kg</span>
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-semibold text-zinc-400 block uppercase">
                      PRs Broken
                    </span>
                    <span className="text-xs font-black text-[#2B8220] font-mono flex items-center justify-center space-x-1 mt-0.5">
                      <Award className="w-3 h-3 text-[#2B8220]" />
                      <span>{w.prsBroken || 0}</span>
                    </span>
                  </div>
                </div>

                {/* Detailed Exercise Logs Breakdown */}
                <div className="space-y-2.5">
                  <span className="text-[11px] font-extrabold text-zinc-400 uppercase tracking-wider block">
                    Exercises & Max Weight/Reps Overview
                  </span>

                  {w.exerciseLogs.map((el) => {
                    // Compute Max Weight & Max Reps for this exercise session
                    const maxWeight = Math.max(...el.sets.map((s) => s.weightKg), 0);
                    const maxReps = Math.max(...el.sets.map((s) => s.reps), 0);

                    return (
                      <div
                        key={el.id}
                        className="bg-white p-4 rounded-2xl border border-zinc-100 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-extrabold text-xs text-zinc-900 block">
                              {el.exerciseName}
                            </span>
                            <span className="text-[10px] font-semibold text-zinc-400">
                              {el.muscleGroup}
                            </span>
                          </div>

                          {/* Max Weight / Reps Badge */}
                          <div className="bg-[#EAF9E7] text-[#2B8220] border border-[#A1EA96]/40 px-2.5 py-1 rounded-full text-[10px] font-black font-mono">
                            Max: {maxWeight}kg × {maxReps}
                          </div>
                        </div>

                        {/* Individual Sets Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1">
                          {el.sets.map((s) => (
                            <div
                              key={s.id}
                              className="text-[10px] bg-zinc-50 text-zinc-700 font-mono font-bold px-2.5 py-1.5 rounded-xl border border-zinc-100 flex items-center justify-between"
                            >
                              <span className="text-zinc-400">Set {s.setNumber}:</span>
                              <span>{s.weightKg}kg × {s.reps}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* LOG PAST WORKOUT MODAL */}
      {isLogPastWorkoutOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleLogPastWorkout}
            className="w-full max-w-md bg-white rounded-3xl p-6 border border-zinc-100 shadow-2xl space-y-4 animate-in zoom-in-95"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h3 className="text-base font-bold text-zinc-900 tracking-tight">
                Log Workout for {selectedDateStr}
              </h3>
              <button
                type="button"
                onClick={() => setIsLogPastWorkoutOpen(false)}
                className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Workout Date
              </label>
              <input
                type="date"
                required
                value={selectedDateStr}
                onChange={(e) => setSelectedDateStr(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 border-0 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-[#8B72FF] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Select Routine Split
              </label>
              <select
                value={selectedSplitId}
                onChange={(e) => setSelectedSplitId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 border-0 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-[#8B72FF] focus:bg-white focus:outline-none"
              >
                {splits.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.exercises.length} exercises)
                  </option>
                ))}
              </select>
            </div>

            <p className="text-xs text-zinc-500 font-medium leading-relaxed">
              This will create a completed log for {selectedDateStr} with baseline sets & reps that you can inspect and track progressive overload against.
            </p>

            <div className="flex items-center space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setIsLogPastWorkoutOpen(false)}
                className="flex-1 py-3 rounded-2xl border border-zinc-200 font-bold text-xs text-zinc-700 hover:bg-zinc-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 rounded-2xl bg-[#8B72FF] hover:bg-[#785BFF] text-white font-bold text-xs shadow-[0_4px_14px_rgba(139,114,255,0.35)] transition-all active:scale-95"
              >
                Save Past Workout
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

