import { DailySplit, Exercise, ExercisePreviousStat, ProgressiveOverloadComparison, SetLog, WorkoutLog } from '@/types/workout';
import { DEFAULT_EXERCISES, DEFAULT_SPLITS, getSampleWorkoutLogs } from './mock-data';
import { getSupabaseClient } from './supabase';

const STORAGE_KEYS = {
  WORKOUTS: 'po_tracker_workouts',
  SPLITS: 'po_tracker_splits',
  CUSTOM_EXERCISES: 'po_tracker_custom_exercises',
  SUPABASE_CONFIG: 'po_tracker_supabase_config',
};

// Compute estimated 1RM using Epley Formula: Weight * (1 + Reps/30)
export function calculate1RM(weightKg: number, reps: number): number {
  if (!weightKg || !reps) return 0;
  if (reps === 1) return weightKg;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

// Compute Progressive Overload comparison between current and previous set
export function compareProgressiveOverload(
  currWeight: number,
  currReps: number,
  prevWeight?: number,
  prevReps?: number
): ProgressiveOverloadComparison | null {
  if (!prevWeight || !prevReps) return null;

  const weightDeltaKg = Math.round((currWeight - prevWeight) * 10) / 10;
  const weightDeltaPercent = Math.round(((currWeight - prevWeight) / prevWeight) * 1000) / 10;

  const currVol = currWeight * currReps;
  const prevVol = prevWeight * prevReps;
  const volumeDeltaKg = Math.round((currVol - prevVol) * 10) / 10;
  const volumeDeltaPercent = Math.round(((currVol - prevVol) / prevVol) * 1000) / 10;

  const prev1RM = calculate1RM(prevWeight, prevReps);
  const curr1RM = calculate1RM(currWeight, currReps);
  const oneRMDeltaPercent = prev1RM > 0 ? Math.round(((curr1RM - prev1RM) / prev1RM) * 1000) / 10 : 0;

  const isPR = currWeight > prevWeight || (currWeight === prevWeight && currReps > prevReps);

  return {
    prevWeight,
    prevReps,
    currWeight,
    currReps,
    weightDeltaKg,
    weightDeltaPercent,
    volumeDeltaKg,
    volumeDeltaPercent,
    prev1RM,
    curr1RM,
    oneRMDeltaPercent,
    isPR,
  };
}

export class WorkoutStore {
  // Get all saved workouts
  static getWorkouts(): WorkoutLog[] {
    if (typeof window === 'undefined') return getSampleWorkoutLogs();
    
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.WORKOUTS);
      if (!stored) {
        const initial = getSampleWorkoutLogs();
        localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(initial));
        return initial;
      }
      return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse workouts from localStorage:', e);
      return getSampleWorkoutLogs();
    }
  }

  // Save new or updated workout
  static saveWorkout(workout: WorkoutLog): WorkoutLog[] {
    const workouts = this.getWorkouts();
    const existingIndex = workouts.findIndex((w) => w.id === workout.id);

    let updatedWorkouts: WorkoutLog[];
    if (existingIndex >= 0) {
      updatedWorkouts = [...workouts];
      updatedWorkouts[existingIndex] = workout;
    } else {
      updatedWorkouts = [workout, ...workouts];
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(updatedWorkouts));
    }

    // Async sync to Supabase if client available
    this.asyncSyncToSupabase(workout);

    return updatedWorkouts;
  }

  // Delete workout
  static deleteWorkout(id: string): WorkoutLog[] {
    const workouts = this.getWorkouts().filter((w) => w.id !== id);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(workouts));
    }
    return workouts;
  }

  // Find previous set logs for a given exercise to show PREVIOUS performance during workout
  static getPreviousExercisePerformance(exerciseId: string, currentWorkoutId?: string): ExercisePreviousStat | null {
    const workouts = this.getWorkouts();
    
    // Sort completed workouts by date descending
    const completedWorkouts = workouts
      .filter((w) => w.id !== currentWorkoutId && w.completedAt)
      .sort((a, b) => new Date(b.completedAt || b.date).getTime() - new Date(a.completedAt || a.date).getTime());

    for (const workout of completedWorkouts) {
      const exerciseLog = workout.exerciseLogs.find((el) => el.exerciseId === exerciseId);
      if (exerciseLog && exerciseLog.sets.length > 0) {
        const completedSets = exerciseLog.sets.filter((s) => s.isCompleted);
        if (completedSets.length === 0) continue;

        let maxWeight = 0;
        let maxEst1RM = 0;
        let totalVol = 0;

        const setsSummary = completedSets.map((s) => {
          if (s.weightKg > maxWeight) maxWeight = s.weightKg;
          const est1RM = calculate1RM(s.weightKg, s.reps);
          if (est1RM > maxEst1RM) maxEst1RM = est1RM;
          totalVol += s.weightKg * s.reps;

          return {
            setNumber: s.setNumber,
            weightKg: s.weightKg,
            reps: s.reps,
          };
        });

        return {
          exerciseId,
          workoutDate: workout.date,
          sets: setsSummary,
          maxWeightKg: maxWeight,
          maxEstimated1RM: maxEst1RM,
          totalVolumeKg: totalVol,
        };
      }
    }

    return null;
  }

  // Daily Splits Management
  static getSplits(): DailySplit[] {
    if (typeof window === 'undefined') return DEFAULT_SPLITS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SPLITS);
      if (!stored) {
        localStorage.setItem(STORAGE_KEYS.SPLITS, JSON.stringify(DEFAULT_SPLITS));
        return DEFAULT_SPLITS;
      }
      return JSON.parse(stored);
    } catch {
      return DEFAULT_SPLITS;
    }
  }

  static saveSplit(split: DailySplit): DailySplit[] {
    const splits = this.getSplits();
    const idx = splits.findIndex((s) => s.id === split.id);
    let updated: DailySplit[];

    if (idx >= 0) {
      updated = [...splits];
      updated[idx] = split;
    } else {
      updated = [...splits, split];
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.SPLITS, JSON.stringify(updated));
    }
    return updated;
  }

  // All Exercises
  static getExercises(): Exercise[] {
    if (typeof window === 'undefined') return DEFAULT_EXERCISES;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CUSTOM_EXERCISES);
      const custom: Exercise[] = stored ? JSON.parse(stored) : [];
      return [...DEFAULT_EXERCISES, ...custom];
    } catch {
      return DEFAULT_EXERCISES;
    }
  }

  static addCustomExercise(exercise: Exercise): Exercise[] {
    const currentCustom = this.getCustomExercisesOnly();
    const updated = [exercise, ...currentCustom];
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_EXERCISES, JSON.stringify(updated));
    }
    return [...DEFAULT_EXERCISES, ...updated];
  }

  private static getCustomExercisesOnly(): Exercise[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CUSTOM_EXERCISES);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  // Async sync to Supabase when workout completes
  private static async asyncSyncToSupabase(workout: WorkoutLog) {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    try {
      // Upsert workout
      const { data: wData, error: wErr } = await supabase.from('workouts').upsert({
        id: workout.id,
        user_id: workout.userId || 'default_user',
        name: workout.name,
        split_type: workout.splitType,
        workout_date: workout.date,
        started_at: workout.startedAt,
        completed_at: workout.completedAt || new Date().toISOString(),
        duration_seconds: workout.durationSeconds,
        total_volume_kg: workout.totalVolumeKg,
        prs_broken: workout.prsBroken || 0,
        notes: workout.notes || '',
      });

      if (wErr) {
        console.warn('Supabase workout sync error:', wErr);
        return;
      }

      // Sync exercises and sets
      for (const el of workout.exerciseLogs) {
        const { data: elData, error: elErr } = await supabase.from('exercise_logs').upsert({
          id: el.id,
          workout_id: workout.id,
          exercise_id: el.exerciseId,
          exercise_name: el.exerciseName,
          muscle_group: el.muscleGroup,
          notes: el.notes || '',
        });

        if (!elErr) {
          for (const s of el.sets) {
            await supabase.from('set_logs').upsert({
              id: s.id,
              exercise_log_id: el.id,
              workout_id: workout.id,
              exercise_id: el.exerciseId,
              set_number: s.setNumber,
              set_type: s.setType,
              weight_kg: s.weightKg,
              reps: s.reps,
              rpe: s.rpe || null,
              is_completed: s.isCompleted,
            });
          }
        }
      }

      console.log('Successfully synced workout to Supabase!', workout.id);
    } catch (err) {
      console.warn('Failed async Supabase push:', err);
    }
  }
}
