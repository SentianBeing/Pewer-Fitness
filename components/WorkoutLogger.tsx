'use client';

import React, { useState, useEffect } from 'react';
import {
  Play,
  Plus,
  Check,
  Timer as TimerIcon,
  X,
  TrendingUp,
  Award,
  ChevronRight,
  Sparkles,
  Dumbbell,
  Trash2,
  Copy,
  Flame,
  Clock,
  Zap,
} from 'lucide-react';
import { DailySplit, Exercise, ExerciseLog, SetLog, SetType, WorkoutLog } from '@/types/workout';
import { calculate1RM, compareProgressiveOverload, WorkoutStore } from '@/lib/storage';
import { RestTimer } from './RestTimer';

interface WorkoutLoggerProps {
  onWorkoutCompleted: () => void;
}

export const WorkoutLogger: React.FC<WorkoutLoggerProps> = ({ onWorkoutCompleted }) => {
  const [splits, setSplits] = useState<DailySplit[]>(() => WorkoutStore.getSplits());
  const [exercises, setExercises] = useState<Exercise[]>(() => WorkoutStore.getExercises());
  const [activeWorkout, setActiveWorkout] = useState<WorkoutLog | null>(null);
  
  // Timer state
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Modal states
  const [isAddExerciseOpen, setIsAddExerciseOpen] = useState(false);
  const [isRestTimerOpen, setIsRestTimerOpen] = useState(false);
  const [restTimerSeconds] = useState(90);
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);

  // Timer interval for active workout
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (activeWorkout) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeWorkout]);

  // Start a new workout from chosen Daily Split
  const handleStartWorkout = (split?: DailySplit) => {
    const now = new Date();
    const workoutName = split ? split.name : 'Custom Workout';
    const splitType = split ? split.type : 'Custom';
    const nowTimestamp = Date.now();

    // Map split exercises into exercise logs
    const initialExerciseLogs: ExerciseLog[] = (split ? split.exercises : []).map((ex, idx) => {
      const prevStat = WorkoutStore.getPreviousExercisePerformance(ex.id);
      
      // Generate default 3 working sets, pre-populated with previous stats if available
      const sets: SetLog[] = [1, 2, 3].map((setNum) => {
        const prevSet = prevStat?.sets.find((s) => s.setNumber === setNum) || prevStat?.sets[0];
        return {
          id: `set_${nowTimestamp}_${idx}_${setNum}`,
          setNumber: setNum,
          setType: 'working' as SetType,
          weightKg: prevSet ? prevSet.weightKg : 0,
          reps: prevSet ? prevSet.reps : 0,
          isCompleted: false,
          prevWeightKg: prevSet?.weightKg,
          prevReps: prevSet?.reps,
        };
      });

      return {
        id: `el_${nowTimestamp}_${idx}`,
        exerciseId: ex.id,
        exerciseName: ex.name,
        muscleGroup: ex.muscleGroup,
        sets,
      };
    });

    const newWorkout: WorkoutLog = {
      id: `w_${nowTimestamp}`,
      name: workoutName,
      splitType,
      date: now.toISOString().split('T')[0],
      startedAt: now.toISOString(),
      durationSeconds: 0,
      exerciseLogs: initialExerciseLogs,
      totalVolumeKg: 0,
      prsBroken: 0,
    };

    setActiveWorkout(newWorkout);
    setElapsedSeconds(0);
  };

  // Add exercise to active workout
  const handleAddExerciseToWorkout = (exercise: Exercise) => {
    if (!activeWorkout) return;

    const prevStat = WorkoutStore.getPreviousExercisePerformance(exercise.id);
    const uniqueTime = activeWorkout.exerciseLogs.length + 1;

    const sets: SetLog[] = [1, 2, 3].map((setNum) => {
      const prevSet = prevStat?.sets.find((s) => s.setNumber === setNum) || prevStat?.sets[0];
      return {
        id: `set_${uniqueTime}_${setNum}`,
        setNumber: setNum,
        setType: 'working' as SetType,
        weightKg: prevSet ? prevSet.weightKg : 0,
        reps: prevSet ? prevSet.reps : 0,
        isCompleted: false,
        prevWeightKg: prevSet?.weightKg,
        prevReps: prevSet?.reps,
      };
    });

    const newExerciseLog: ExerciseLog = {
      id: `el_${uniqueTime}_${activeWorkout.exerciseLogs.length}`,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      muscleGroup: exercise.muscleGroup,
      sets,
    };

    setActiveWorkout({
      ...activeWorkout,
      exerciseLogs: [...activeWorkout.exerciseLogs, newExerciseLog],
    });

    setIsAddExerciseOpen(false);
  };

  // Remove exercise from active workout
  const handleRemoveExercise = (exerciseLogId: string) => {
    if (!activeWorkout) return;
    setActiveWorkout({
      ...activeWorkout,
      exerciseLogs: activeWorkout.exerciseLogs.filter((el) => el.id !== exerciseLogId),
    });
  };

  // Set field update
  const handleUpdateSet = (exerciseLogId: string, setIndex: number, fields: Partial<SetLog>) => {
    if (!activeWorkout) return;

    const updatedExerciseLogs = activeWorkout.exerciseLogs.map((el) => {
      if (el.id !== exerciseLogId) return el;

      const updatedSets = el.sets.map((s, idx) => {
        if (idx !== setIndex) return s;
        const newSet = { ...s, ...fields };

        // If toggling completion from false to true, open rest timer!
        if (fields.isCompleted === true && !s.isCompleted) {
          setIsRestTimerOpen(true);
        }

        return newSet;
      });

      return { ...el, sets: updatedSets };
    });

    // Recalculate total volume
    let totalVol = 0;
    updatedExerciseLogs.forEach((el) => {
      el.sets.forEach((s) => {
        if (s.isCompleted && s.weightKg > 0 && s.reps > 0) {
          totalVol += s.weightKg * s.reps;
        }
      });
    });

    setActiveWorkout({
      ...activeWorkout,
      exerciseLogs: updatedExerciseLogs,
      totalVolumeKg: Math.round(totalVol),
    });
  };

  // Add set to exercise
  const handleAddSet = (exerciseLogId: string) => {
    if (!activeWorkout) return;

    setActiveWorkout({
      ...activeWorkout,
      exerciseLogs: activeWorkout.exerciseLogs.map((el) => {
        if (el.id !== exerciseLogId) return el;
        const lastSet = el.sets[el.sets.length - 1];
        const nextNum = el.sets.length + 1;
        const prevStat = WorkoutStore.getPreviousExercisePerformance(el.exerciseId);
        const prevSet = prevStat?.sets.find((s) => s.setNumber === nextNum) || prevStat?.sets[0];
        const uniqueTime = Date.now();

        const newSet: SetLog = {
          id: `set_${uniqueTime}_${nextNum}`,
          setNumber: nextNum,
          setType: 'working',
          weightKg: lastSet ? lastSet.weightKg : prevSet ? prevSet.weightKg : 0,
          reps: lastSet ? lastSet.reps : prevSet ? prevSet.reps : 0,
          isCompleted: false,
          prevWeightKg: prevSet?.weightKg,
          prevReps: prevSet?.reps,
        };

        return { ...el, sets: [...el.sets, newSet] };
      }),
    });
  };

  // Delete set from exercise
  const handleDeleteSet = (exerciseLogId: string, setIndex: number) => {
    if (!activeWorkout) return;

    setActiveWorkout({
      ...activeWorkout,
      exerciseLogs: activeWorkout.exerciseLogs.map((el) => {
        if (el.id !== exerciseLogId) return el;
        const filteredSets = el.sets.filter((_, idx) => idx !== setIndex);
        // Re-number remaining sets
        const renumbered = filteredSets.map((s, idx) => ({ ...s, setNumber: idx + 1 }));
        return { ...el, sets: renumbered };
      }),
    });
  };

  // Copy previous weight & reps into set
  const handleCopyPrevSet = (exerciseLogId: string, setIndex: number) => {
    if (!activeWorkout) return;

    const el = activeWorkout.exerciseLogs.find((e) => e.id === exerciseLogId);
    if (!el) return;

    const currentSet = el.sets[setIndex];
    if (currentSet && currentSet.prevWeightKg && currentSet.prevReps) {
      handleUpdateSet(exerciseLogId, setIndex, {
        weightKg: currentSet.prevWeightKg,
        reps: currentSet.prevReps,
      });
    }
  };

  // Calculate PRs and Save Workout
  const handleFinishWorkout = () => {
    if (!activeWorkout) return;

    // Calculate PR count
    let prCount = 0;
    activeWorkout.exerciseLogs.forEach((el) => {
      el.sets.forEach((s) => {
        if (s.isCompleted && s.prevWeightKg && s.prevReps) {
          const comp = compareProgressiveOverload(s.weightKg, s.reps, s.prevWeightKg, s.prevReps);
          if (comp?.isPR) prCount++;
        }
      });
    });

    const finished: WorkoutLog = {
      ...activeWorkout,
      completedAt: new Date().toISOString(),
      durationSeconds: elapsedSeconds,
      prsBroken: prCount,
    };

    WorkoutStore.saveWorkout(finished);
    setIsFinishModalOpen(false);
    setActiveWorkout(null);
    onWorkoutCompleted();
  };

  const formatDuration = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}m ${s < 10 ? '0' : ''}${s}s`;
  };

  // Total completed sets in active workout
  const completedSetsCount = activeWorkout
    ? activeWorkout.exerciseLogs.reduce(
        (acc, el) => acc + el.sets.filter((s) => s.isCompleted).length,
        0
      )
    : 0;

  // Render view when NO active workout is running
  if (!activeWorkout) {
    // Calculate simple activity stats for current session/week
    const workoutsList = WorkoutStore.getWorkouts();
    const totalLogCount = workoutsList.length;
    const totalKgVolume = workoutsList.reduce((acc, w) => acc + (w.totalVolumeKg || 0), 0);
    const totalPrs = workoutsList.reduce((acc, w) => acc + (w.prsBroken || 0), 0);

    return (
      <div className="space-y-6 pb-24 animate-in fade-in">
        {/* Activity Overview Card - Inspired by Reference Image 1 */}
        <div className="bg-white rounded-3xl p-5 border border-zinc-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-zinc-900 tracking-tight">
                Your Activity
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Progressive strength metrics log
              </p>
            </div>
            <span className="text-xs font-bold bg-[#F0ECFF] text-[#6E4DFF] px-3 py-1 rounded-full">
              Strength.OS
            </span>
          </div>

          {/* 3 Circular Activity Gauge Rings */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {/* Ring 1: Workouts / Sessions */}
            <div className="flex flex-col items-center bg-zinc-50/70 p-3 rounded-2xl text-center border border-zinc-100">
              <div className="relative w-14 h-14 flex items-center justify-center my-1">
                <svg className="w-14 h-14 -rotate-90">
                  <circle cx="28" cy="28" r="22" className="stroke-zinc-200" strokeWidth="4.5" fill="transparent" />
                  <circle
                    cx="28"
                    cy="28"
                    r="22"
                    className="stroke-[#8B72FF]"
                    strokeWidth="4.5"
                    strokeDasharray={138}
                    strokeDashoffset={138 - (138 * Math.min(totalLogCount / 12, 1))}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-xs font-black text-zinc-900">{totalLogCount}</span>
                  <span className="text-[8px] text-zinc-400 font-semibold uppercase">Logs</span>
                </div>
              </div>
              <span className="text-[11px] font-bold text-zinc-800 mt-1">Workouts</span>
              <span className="text-[9px] text-zinc-400 font-medium">Logged Sessions</span>
            </div>

            {/* Ring 2: Tonnage */}
            <div className="flex flex-col items-center bg-zinc-50/70 p-3 rounded-2xl text-center border border-zinc-100">
              <div className="relative w-14 h-14 flex items-center justify-center my-1">
                <svg className="w-14 h-14 -rotate-90">
                  <circle cx="28" cy="28" r="22" className="stroke-zinc-200" strokeWidth="4.5" fill="transparent" />
                  <circle
                    cx="28"
                    cy="28"
                    r="22"
                    className="stroke-[#48BD39]"
                    strokeWidth="4.5"
                    strokeDasharray={138}
                    strokeDashoffset={138 - (138 * Math.min(totalKgVolume / 10000, 1))}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-[11px] font-black text-zinc-900">
                    {totalKgVolume > 1000 ? `${(totalKgVolume / 1000).toFixed(1)}k` : totalKgVolume}
                  </span>
                  <span className="text-[8px] text-zinc-400 font-semibold uppercase">kg</span>
                </div>
              </div>
              <span className="text-[11px] font-bold text-zinc-800 mt-1">Tonnage</span>
              <span className="text-[9px] text-zinc-400 font-medium">Volume Lifted</span>
            </div>

            {/* Ring 3: Overload PRs */}
            <div className="flex flex-col items-center bg-zinc-50/70 p-3 rounded-2xl text-center border border-zinc-100">
              <div className="relative w-14 h-14 flex items-center justify-center my-1">
                <svg className="w-14 h-14 -rotate-90">
                  <circle cx="28" cy="28" r="22" className="stroke-zinc-200" strokeWidth="4.5" fill="transparent" />
                  <circle
                    cx="28"
                    cy="28"
                    r="22"
                    className="stroke-[#B3A1FF]"
                    strokeWidth="4.5"
                    strokeDasharray={138}
                    strokeDashoffset={138 - (138 * Math.min(totalPrs / 20, 1))}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-xs font-black text-zinc-900">{totalPrs}</span>
                  <span className="text-[8px] text-zinc-400 font-semibold uppercase">PRs</span>
                </div>
              </div>
              <span className="text-[11px] font-bold text-zinc-800 mt-1">Progress</span>
              <span className="text-[9px] text-zinc-400 font-medium">PRs Broken</span>
            </div>
          </div>
        </div>

        {/* Start Blank Workout CTA */}
        <div className="bg-gradient-to-r from-zinc-900 to-zinc-950 text-white rounded-3xl p-5 shadow-lg relative overflow-hidden flex items-center justify-between">
          <div className="space-y-1 z-10">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#A1EA96] bg-[#A1EA96]/15 px-2.5 py-0.5 rounded-full border border-[#A1EA96]/30">
              Quick Start
            </span>
            <h3 className="text-lg font-bold tracking-tight text-white">
              Start Empty Workout
            </h3>
            <p className="text-xs text-zinc-300 max-w-xs font-normal">
              Log custom exercises on the fly with live overload tracking.
            </p>
          </div>
          <button
            id="quick-start-custom-btn"
            onClick={() => handleStartWorkout()}
            className="z-10 px-5 py-3 bg-[#8B72FF] hover:bg-[#785BFF] text-white font-bold text-xs rounded-2xl shadow-[0_4px_14px_rgba(139,114,255,0.4)] transition-all active:scale-95 flex items-center space-x-1.5 shrink-0"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Start Now</span>
          </button>
        </div>

        {/* Daily Split Templates Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-zinc-900 tracking-tight">
              My Workouts & Routines
            </h3>
            <span className="text-xs font-semibold text-zinc-400">{splits.length} Available</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {splits.map((split) => (
              <div
                key={split.id}
                className="bg-white rounded-3xl p-5 border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F0ECFF] text-[#6E4DFF]">
                      {split.type} Split
                    </span>
                    <span className="text-xs text-zinc-400 font-medium">
                      {split.exercises.length} Exercises
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-zinc-900 tracking-tight">
                    {split.name}
                  </h4>
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {split.exercises.slice(0, 4).map((ex) => (
                      <span
                        key={ex.id}
                        className="text-[10px] bg-zinc-100 text-zinc-700 font-medium px-2.5 py-1 rounded-full"
                      >
                        {ex.name}
                      </span>
                    ))}
                    {split.exercises.length > 4 && (
                      <span className="text-[10px] font-medium text-zinc-400 px-1 py-1">
                        +{split.exercises.length - 4} more
                      </span>
                    )}
                  </div>
                </div>

                <button
                  id={`start-split-${split.id}`}
                  onClick={() => handleStartWorkout(split)}
                  className="w-full py-2.5 rounded-2xl bg-[#8B72FF] hover:bg-[#785BFF] text-white text-xs font-bold flex items-center justify-center space-x-2 shadow-[0_4px_14px_rgba(139,114,255,0.3)] transition-all active:scale-95"
                >
                  <Play className="w-3.5 h-3.5 fill-white shrink-0" />
                  <span>Start Workout</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE WORKOUT LOGGING INTERFACE
  return (
    <div className="space-y-4 pb-28 animate-in fade-in">
      {/* Sticky Top Status Bar - Smooth Ultra-Rounded Header */}
      <div className="sticky top-16 z-30 bg-white/95 backdrop-blur-md rounded-3xl p-4 shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-zinc-100">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF4E18] animate-pulse" />
              <h2 className="text-base font-bold tracking-tight text-zinc-900">
                {activeWorkout.name}
              </h2>
            </div>
            <div className="flex items-center space-x-3 text-xs text-zinc-500 mt-1 font-mono font-medium">
              <span className="flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5 text-[#8B72FF]" />
                <span>{formatDuration(elapsedSeconds)}</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Dumbbell className="w-3.5 h-3.5 text-[#2B8220]" />
                <span>{activeWorkout.totalVolumeKg.toLocaleString()} kg</span>
              </span>
              <span>•</span>
              <span className="text-zinc-400">{completedSetsCount} sets</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              id="open-rest-timer-btn"
              onClick={() => setIsRestTimerOpen(true)}
              className="p-2.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition-colors"
              title="Rest Timer"
            >
              <TimerIcon className="w-4 h-4 text-zinc-700" />
            </button>

            <button
              id="finish-workout-btn"
              onClick={() => setIsFinishModalOpen(true)}
              className="px-4 py-2 rounded-full bg-[#8B72FF] hover:bg-[#785BFF] text-white font-bold text-xs flex items-center space-x-1 shadow-[0_4px_14px_rgba(139,114,255,0.35)] transition-all active:scale-95"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Finish</span>
            </button>
          </div>
        </div>
      </div>

      {/* Exercises List */}
      <div className="space-y-4">
        {activeWorkout.exerciseLogs.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 border border-zinc-100 text-center space-y-3 shadow-sm">
            <Dumbbell className="w-10 h-10 text-zinc-300 mx-auto" />
            <h3 className="text-base font-bold text-zinc-900">No Exercises Added</h3>
            <p className="text-xs text-zinc-400 max-w-xs mx-auto">
              Tap the button below to add exercises to your current strength workout.
            </p>
          </div>
        ) : (
          activeWorkout.exerciseLogs.map((el) => {
            const prevStat = WorkoutStore.getPreviousExercisePerformance(el.exerciseId);

            return (
              <div
                key={el.id}
                className="bg-white rounded-3xl p-4 sm:p-5 border border-zinc-100 shadow-[0_4px_25px_rgba(0,0,0,0.03)] space-y-4"
              >
                {/* Exercise Header */}
                <div className="flex items-start justify-between border-b border-zinc-100 pb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#F0ECFF] text-[#6E4DFF] flex items-center justify-center shrink-0">
                      <Dumbbell className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 text-zinc-600">
                          {el.muscleGroup}
                        </span>
                        {prevStat && (
                          <span className="text-[10px] text-zinc-400 font-medium flex items-center space-x-1">
                            <Flame className="w-3 h-3 text-[#8B72FF]" />
                            <span>Prev Best: {prevStat.maxWeightKg}kg</span>
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-zinc-900 tracking-tight mt-0.5">
                        {el.exerciseName}
                      </h3>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoveExercise(el.id)}
                    className="p-1.5 rounded-xl text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Remove Exercise"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Sets Table - Mobile Optimized Soft Rounded Inputs */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-zinc-400 font-bold uppercase tracking-wider text-[10px] border-b border-zinc-100">
                        <th className="pb-2 w-10 text-center">Set</th>
                        <th className="pb-2 min-w-[90px]">Prev Log</th>
                        <th className="pb-2 w-24">Weight (kg)</th>
                        <th className="pb-2 w-20">Reps</th>
                        <th className="pb-2 min-w-[100px]">Overload</th>
                        <th className="pb-2 w-10 text-center">Done</th>
                        <th className="pb-2 w-8"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-50 border-b border-zinc-100">
                      {el.sets.map((s, setIdx) => {
                        const comp = compareProgressiveOverload(
                          s.weightKg,
                          s.reps,
                          s.prevWeightKg,
                          s.prevReps
                        );

                        return (
                          <tr key={s.id} className={`group ${s.isCompleted ? 'bg-purple-50/20' : ''}`}>
                            {/* Set Number */}
                            <td className="py-2.5 text-center font-bold text-zinc-900">
                              <span className="w-6 h-6 rounded-lg bg-zinc-100 text-zinc-700 inline-flex items-center justify-center text-xs font-mono font-bold">
                                {s.setNumber}
                              </span>
                            </td>

                            {/* Previous Session Log */}
                            <td className="py-2.5 text-zinc-500 font-medium">
                              {s.prevWeightKg && s.prevReps ? (
                                <button
                                  type="button"
                                  onClick={() => handleCopyPrevSet(el.id, setIdx)}
                                  className="inline-flex items-center space-x-1 px-2 py-1 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-[11px] font-mono font-semibold transition-colors"
                                  title="Click to copy previous weight & reps"
                                >
                                  <span>{s.prevWeightKg}kg × {s.prevReps}</span>
                                  <Copy className="w-3 h-3 text-zinc-400" />
                                </button>
                              ) : (
                                <span className="text-zinc-400 text-[10px]">Initial</span>
                              )}
                            </td>

                            {/* Weight Input */}
                            <td className="py-2.5">
                              <input
                                type="number"
                                step="0.5"
                                value={s.weightKg || ''}
                                onChange={(e) =>
                                  handleUpdateSet(el.id, setIdx, {
                                    weightKg: parseFloat(e.target.value) || 0,
                                  })
                                }
                                placeholder="0"
                                className="w-16 px-2.5 py-1.5 rounded-xl bg-zinc-100 border-0 text-zinc-900 font-bold text-sm font-mono text-center focus:ring-2 focus:ring-[#8B72FF] focus:bg-white focus:outline-none transition-all"
                              />
                            </td>

                            {/* Reps Input */}
                            <td className="py-2.5">
                              <input
                                type="number"
                                value={s.reps || ''}
                                onChange={(e) =>
                                  handleUpdateSet(el.id, setIdx, {
                                    reps: parseInt(e.target.value, 10) || 0,
                                  })
                                }
                                placeholder="0"
                                className="w-14 px-2.5 py-1.5 rounded-xl bg-zinc-100 border-0 text-zinc-900 font-bold text-sm font-mono text-center focus:ring-2 focus:ring-[#8B72FF] focus:bg-white focus:outline-none transition-all"
                              />
                            </td>

                            {/* Live Progressive Overload Indicator Badge */}
                            <td className="py-2.5">
                              {comp && s.weightKg > 0 && s.reps > 0 ? (
                                <div className="flex flex-col space-y-0.5">
                                  {comp.isPR ? (
                                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-[#F0ECFF] text-[#6E4DFF] font-bold text-[10px]">
                                      <Award className="w-3 h-3 text-[#8B72FF]" />
                                      <span>PR! +{comp.weightDeltaPercent}%</span>
                                    </span>
                                  ) : comp.weightDeltaKg > 0 ? (
                                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-[#EAF9E7] text-[#2B8220] font-bold text-[10px]">
                                      <TrendingUp className="w-3 h-3 text-[#2B8220]" />
                                      <span>+{comp.weightDeltaKg}kg (+{comp.weightDeltaPercent}%)</span>
                                    </span>
                                  ) : comp.volumeDeltaKg > 0 ? (
                                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-[#EAF9E7] text-[#2B8220] font-semibold text-[10px]">
                                      <span>+{comp.volumeDeltaPercent}% Vol</span>
                                    </span>
                                  ) : (
                                    <span className="text-zinc-400 text-[10px] font-mono">Equal</span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-zinc-300 text-[10px]">--</span>
                              )}
                            </td>

                            {/* Completion Checkbox */}
                            <td className="py-2.5 text-center">
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateSet(el.id, setIdx, {
                                    isCompleted: !s.isCompleted,
                                  })
                                }
                                className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all ${
                                  s.isCompleted
                                    ? 'bg-[#8B72FF] text-white shadow-[0_2px_8px_rgba(139,114,255,0.4)]'
                                    : 'bg-zinc-100 hover:bg-zinc-200 text-transparent border border-zinc-200'
                                }`}
                              >
                                <Check className="w-4 h-4 stroke-[3]" />
                              </button>
                            </td>

                            {/* Delete Set */}
                            <td className="py-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleDeleteSet(el.id, setIdx)}
                                className="p-1 rounded text-zinc-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Delete Set"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Add Set Button */}
                <button
                  type="button"
                  onClick={() => handleAddSet(el.id)}
                  className="w-full py-2.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold text-xs flex items-center justify-center space-x-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Set</span>
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Add Exercise Floating / Bottom Button */}
      <div className="pt-2">
        <button
          id="open-add-exercise-modal-btn"
          onClick={() => setIsAddExerciseOpen(true)}
          className="w-full py-3.5 rounded-2xl bg-zinc-900 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-lg hover:bg-zinc-800 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Exercise</span>
        </button>
      </div>

      {/* ADD EXERCISE MODAL */}
      {isAddExerciseOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[85vh] flex flex-col border border-zinc-100">
            <div className="flex items-center justify-between mb-4 border-b border-zinc-100 pb-3">
              <h3 className="text-base font-bold text-zinc-900 tracking-tight">
                Select Exercise
              </h3>
              <button
                onClick={() => setIsAddExerciseOpen(false)}
                className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2 pr-1 flex-1">
              {exercises.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => handleAddExerciseToWorkout(ex)}
                  className="w-full p-3.5 rounded-2xl border border-zinc-100 bg-zinc-50/50 hover:bg-[#F0ECFF]/60 flex items-center justify-between text-left transition-all group"
                >
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900">
                      {ex.name}
                    </h4>
                    <span className="text-xs text-zinc-400 font-medium">
                      {ex.muscleGroup} {ex.equipment ? `• ${ex.equipment}` : ''}
                    </span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-zinc-400 group-hover:text-[#8B72FF] group-hover:translate-x-1 transition-all" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FINISH WORKOUT CONFIRMATION MODAL */}
      {isFinishModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl text-center space-y-5 animate-in zoom-in-95 border border-zinc-100">
            {/* Trophy Illustration Icon */}
            <div className="w-16 h-16 rounded-3xl bg-[#F0ECFF] text-[#6E4DFF] flex items-center justify-center mx-auto">
              <Award className="w-8 h-8 stroke-[2]" />
            </div>

            <div>
              <span className="text-xs font-bold text-[#2B8220] block uppercase tracking-wider mb-1">
                You did it!
              </span>
              <h3 className="text-2xl font-black text-zinc-900 tracking-tight">
                Workout Done
              </h3>
              <p className="text-xs text-zinc-500 font-medium mt-1">
                Well done! Your strength workout session and progressive overload logs are nicely saved.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 bg-zinc-50 p-4 rounded-2xl border border-zinc-100 text-left">
              <div>
                <span className="text-[10px] text-zinc-400 font-bold uppercase">Duration</span>
                <p className="text-sm font-bold text-zinc-900 font-mono mt-0.5">
                  {formatDuration(elapsedSeconds)}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 font-bold uppercase">Total Volume</span>
                <p className="text-sm font-bold text-zinc-900 font-mono mt-0.5">
                  {activeWorkout.totalVolumeKg.toLocaleString()} kg
                </p>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 font-bold uppercase">Completed Sets</span>
                <p className="text-sm font-bold text-zinc-900 font-mono mt-0.5">
                  {completedSetsCount} sets
                </p>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 font-bold uppercase">Overload PRs</span>
                <p className="text-sm font-bold text-[#2B8220] font-mono mt-0.5">
                  {activeWorkout.exerciseLogs.reduce((acc, el) => {
                    return (
                      acc +
                      el.sets.filter((s) => {
                        const c = compareProgressiveOverload(s.weightKg, s.reps, s.prevWeightKg, s.prevReps);
                        return c?.isPR;
                      }).length
                    );
                  }, 0)}{' '}
                  PRs
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                id="confirm-finish-workout-btn"
                onClick={handleFinishWorkout}
                className="w-full py-3.5 rounded-2xl bg-[#8B72FF] hover:bg-[#785BFF] text-white font-bold text-sm shadow-[0_6px_20px_rgba(139,114,255,0.35)] transition-all active:scale-95"
              >
                Done
              </button>
              <button
                onClick={() => setIsFinishModalOpen(false)}
                className="w-full py-2.5 text-xs font-semibold text-zinc-400 hover:text-zinc-600 transition-colors"
              >
                Resume Logging
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REST TIMER POPUP */}
      <RestTimer
        isOpen={isRestTimerOpen}
        onClose={() => setIsRestTimerOpen(false)}
        defaultSeconds={restTimerSeconds}
      />
    </div>
  );

};
