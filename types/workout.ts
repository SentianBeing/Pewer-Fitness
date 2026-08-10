export type MuscleGroup = 
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Quads'
  | 'Hamstrings'
  | 'Glutes'
  | 'Calves'
  | 'Abs'
  | 'Forearms';

export type SetType = 'warmup' | 'working' | 'drop' | 'failure';

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  secondaryMuscles?: MuscleGroup[];
  equipment?: string;
  notes?: string;
}

export interface DailySplit {
  id: string;
  name: string; // e.g. "Push Day A", "Pull Focus", "Leg Heavy"
  type: 'Push' | 'Pull' | 'Legs' | 'Upper' | 'Lower' | 'Full Body' | 'Custom';
  exercises: Exercise[];
}

export interface SetLog {
  id: string;
  setNumber: number;
  setType: SetType;
  weightKg: number;
  reps: number;
  rpe?: number; // 1-10 Rating of Perceived Exertion
  isCompleted: boolean;
  // Computed vs previous session set
  prevWeightKg?: number;
  prevReps?: number;
}

export interface ExerciseLog {
  id: string;
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  sets: SetLog[];
  notes?: string;
}

export interface WorkoutLog {
  id: string;
  userId?: string;
  name: string; // e.g. "Push Day A"
  splitType: string;
  date: string; // YYYY-MM-DD
  startedAt: string; // ISO string
  completedAt?: string; // ISO string
  durationSeconds: number;
  exerciseLogs: ExerciseLog[];
  notes?: string;
  totalVolumeKg: number;
  prsBroken?: number;
}

export interface ExercisePreviousStat {
  exerciseId: string;
  workoutDate: string;
  sets: { setNumber: number; weightKg: number; reps: number }[];
  maxWeightKg: number;
  maxEstimated1RM: number;
  totalVolumeKg: number;
}

export interface ProgressiveOverloadComparison {
  prevWeight: number;
  prevReps: number;
  currWeight: number;
  currReps: number;
  weightDeltaKg: number;
  weightDeltaPercent: number;
  volumeDeltaKg: number;
  volumeDeltaPercent: number;
  prev1RM: number;
  curr1RM: number;
  oneRMDeltaPercent: number;
  isPR: boolean;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
  lastSyncedAt?: string;
}
