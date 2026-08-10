import { DailySplit, Exercise, WorkoutLog } from '@/types/workout';

export const DEFAULT_EXERCISES: Exercise[] = [
  // Chest
  { id: 'bench_press', name: 'Barbell Bench Press', muscleGroup: 'Chest', secondaryMuscles: ['Triceps', 'Shoulders'], equipment: 'Barbell' },
  { id: 'incline_db_press', name: 'Incline Dumbbell Press', muscleGroup: 'Chest', secondaryMuscles: ['Shoulders', 'Triceps'], equipment: 'Dumbbell' },
  { id: 'cable_fly', name: 'Cable Chest Fly', muscleGroup: 'Chest', equipment: 'Cable' },
  { id: 'dips', name: 'Chest Dips', muscleGroup: 'Chest', secondaryMuscles: ['Triceps'], equipment: 'Bodyweight' },

  // Back
  { id: 'lat_pulldown', name: 'Lat Pulldown', muscleGroup: 'Back', secondaryMuscles: ['Biceps'], equipment: 'Cable' },
  { id: 'barbell_row', name: 'Barbell Bent-Over Row', muscleGroup: 'Back', secondaryMuscles: ['Biceps'], equipment: 'Barbell' },
  { id: 'seated_cable_row', name: 'Seated Cable Row', muscleGroup: 'Back', secondaryMuscles: ['Biceps'], equipment: 'Cable' },
  { id: 'pullups', name: 'Pull-Ups', muscleGroup: 'Back', secondaryMuscles: ['Biceps'], equipment: 'Bodyweight' },

  // Shoulders
  { id: 'overhead_press', name: 'Overhead Barbell Press', muscleGroup: 'Shoulders', secondaryMuscles: ['Triceps'], equipment: 'Barbell' },
  { id: 'lateral_raise', name: 'Dumbbell Lateral Raise', muscleGroup: 'Shoulders', equipment: 'Dumbbell' },
  { id: 'face_pulls', name: 'Cable Face Pulls', muscleGroup: 'Shoulders', secondaryMuscles: ['Back'], equipment: 'Cable' },

  // Quads
  { id: 'barbell_squat', name: 'Barbell Back Squat', muscleGroup: 'Quads', secondaryMuscles: ['Glutes'], equipment: 'Barbell' },
  { id: 'leg_press', name: 'Leg Press', muscleGroup: 'Quads', secondaryMuscles: ['Glutes'], equipment: 'Machine' },
  { id: 'leg_extension', name: 'Leg Extension', muscleGroup: 'Quads', equipment: 'Machine' },

  // Hamstrings & Glutes
  { id: 'romanian_deadlift', name: 'Romanian Deadlift (RDL)', muscleGroup: 'Hamstrings', secondaryMuscles: ['Glutes', 'Back'], equipment: 'Barbell' },
  { id: 'lying_leg_curl', name: 'Lying Leg Curl', muscleGroup: 'Hamstrings', equipment: 'Machine' },

  // Biceps & Triceps
  { id: 'barbell_curl', name: 'Barbell Bicep Curl', muscleGroup: 'Biceps', equipment: 'Barbell' },
  { id: 'hammer_curl', name: 'Dumbbell Hammer Curl', muscleGroup: 'Biceps', secondaryMuscles: ['Forearms'], equipment: 'Dumbbell' },
  { id: 'tricep_pushdown', name: 'Tricep Rope Pushdown', muscleGroup: 'Triceps', equipment: 'Cable' },
  { id: 'skull_crusher', name: 'EZ-Bar Skull Crusher', muscleGroup: 'Triceps', equipment: 'Barbell' },

  // Calves & Abs
  { id: 'calf_raise', name: 'Standing Calf Raise', muscleGroup: 'Calves', equipment: 'Machine' },
  { id: 'hanging_leg_raise', name: 'Hanging Leg Raise', muscleGroup: 'Abs', equipment: 'Bodyweight' },
];

export const DEFAULT_SPLITS: DailySplit[] = [
  {
    id: 'split_push',
    name: 'Push Day (Chest, Shoulders, Triceps)',
    type: 'Push',
    exercises: [
      DEFAULT_EXERCISES.find((e) => e.id === 'bench_press')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'incline_db_press')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'overhead_press')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'lateral_raise')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'tricep_pushdown')!,
    ],
  },
  {
    id: 'split_pull',
    name: 'Pull Day (Back, Rear Delts, Biceps)',
    type: 'Pull',
    exercises: [
      DEFAULT_EXERCISES.find((e) => e.id === 'lat_pulldown')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'barbell_row')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'seated_cable_row')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'face_pulls')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'barbell_curl')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'hammer_curl')!,
    ],
  },
  {
    id: 'split_legs',
    name: 'Legs & Core (Quads, Hamstrings, Calves, Abs)',
    type: 'Legs',
    exercises: [
      DEFAULT_EXERCISES.find((e) => e.id === 'barbell_squat')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'romanian_deadlift')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'leg_press')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'lying_leg_curl')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'calf_raise')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'hanging_leg_raise')!,
    ],
  },
  {
    id: 'split_upper',
    name: 'Upper Body Power',
    type: 'Upper',
    exercises: [
      DEFAULT_EXERCISES.find((e) => e.id === 'bench_press')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'lat_pulldown')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'overhead_press')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'barbell_row')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'lateral_raise')!,
    ],
  },
  {
    id: 'split_lower',
    name: 'Lower Body Focus',
    type: 'Lower',
    exercises: [
      DEFAULT_EXERCISES.find((e) => e.id === 'barbell_squat')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'romanian_deadlift')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'leg_extension')!,
      DEFAULT_EXERCISES.find((e) => e.id === 'calf_raise')!,
    ],
  },
];

// Generate past 4 weeks of sample workouts showing steady progressive overload
export function getSampleWorkoutLogs(): WorkoutLog[] {
  const today = new Date();
  
  const formatDate = (daysAgo: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  const createISO = (daysAgo: number, hour: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  };

  return [
    // 28 days ago - Push
    {
      id: 'w_hist_1',
      name: 'Push Day A',
      splitType: 'Push',
      date: formatDate(28),
      startedAt: createISO(28, 17),
      completedAt: createISO(28, 18),
      durationSeconds: 3420,
      totalVolumeKg: 8450,
      prsBroken: 0,
      exerciseLogs: [
        {
          id: 'el_1_1',
          exerciseId: 'bench_press',
          exerciseName: 'Barbell Bench Press',
          muscleGroup: 'Chest',
          sets: [
            { id: 's1_1', setNumber: 1, setType: 'working', weightKg: 70, reps: 8, rpe: 8, isCompleted: true },
            { id: 's1_2', setNumber: 2, setType: 'working', weightKg: 70, reps: 8, rpe: 8.5, isCompleted: true },
            { id: 's1_3', setNumber: 3, setType: 'working', weightKg: 70, reps: 7, rpe: 9.5, isCompleted: true },
          ],
        },
        {
          id: 'el_1_2',
          exerciseId: 'overhead_press',
          exerciseName: 'Overhead Barbell Press',
          muscleGroup: 'Shoulders',
          sets: [
            { id: 's1_4', setNumber: 1, setType: 'working', weightKg: 45, reps: 8, rpe: 8, isCompleted: true },
            { id: 's1_5', setNumber: 2, setType: 'working', weightKg: 45, reps: 8, rpe: 9, isCompleted: true },
            { id: 's1_6', setNumber: 3, setType: 'working', weightKg: 45, reps: 6, rpe: 10, isCompleted: true },
          ],
        },
        {
          id: 'el_1_3',
          exerciseId: 'tricep_pushdown',
          exerciseName: 'Tricep Rope Pushdown',
          muscleGroup: 'Triceps',
          sets: [
            { id: 's1_7', setNumber: 1, setType: 'working', weightKg: 25, reps: 12, rpe: 8, isCompleted: true },
            { id: 's1_8', setNumber: 2, setType: 'working', weightKg: 25, reps: 10, rpe: 9, isCompleted: true },
          ],
        },
      ],
    },

    // 21 days ago - Push
    {
      id: 'w_hist_2',
      name: 'Push Day A',
      splitType: 'Push',
      date: formatDate(21),
      startedAt: createISO(21, 17),
      completedAt: createISO(21, 18),
      durationSeconds: 3600,
      totalVolumeKg: 9120,
      prsBroken: 1,
      exerciseLogs: [
        {
          id: 'el_2_1',
          exerciseId: 'bench_press',
          exerciseName: 'Barbell Bench Press',
          muscleGroup: 'Chest',
          sets: [
            { id: 's2_1', setNumber: 1, setType: 'working', weightKg: 72.5, reps: 8, rpe: 8, isCompleted: true, prevWeightKg: 70, prevReps: 8 },
            { id: 's2_2', setNumber: 2, setType: 'working', weightKg: 72.5, reps: 8, rpe: 8.5, isCompleted: true, prevWeightKg: 70, prevReps: 8 },
            { id: 's2_3', setNumber: 3, setType: 'working', weightKg: 72.5, reps: 8, rpe: 9.5, isCompleted: true, prevWeightKg: 70, prevReps: 7 },
          ],
        },
        {
          id: 'el_2_2',
          exerciseId: 'overhead_press',
          exerciseName: 'Overhead Barbell Press',
          muscleGroup: 'Shoulders',
          sets: [
            { id: 's2_4', setNumber: 1, setType: 'working', weightKg: 47.5, reps: 8, rpe: 8.5, isCompleted: true, prevWeightKg: 45, prevReps: 8 },
            { id: 's2_5', setNumber: 2, setType: 'working', weightKg: 47.5, reps: 7, rpe: 9, isCompleted: true, prevWeightKg: 45, prevReps: 8 },
          ],
        },
      ],
    },

    // 14 days ago - Push
    {
      id: 'w_hist_3',
      name: 'Push Day A',
      splitType: 'Push',
      date: formatDate(14),
      startedAt: createISO(14, 17),
      completedAt: createISO(14, 18),
      durationSeconds: 3720,
      totalVolumeKg: 9850,
      prsBroken: 2,
      exerciseLogs: [
        {
          id: 'el_3_1',
          exerciseId: 'bench_press',
          exerciseName: 'Barbell Bench Press',
          muscleGroup: 'Chest',
          sets: [
            { id: 's3_1', setNumber: 1, setType: 'working', weightKg: 75, reps: 8, rpe: 8, isCompleted: true, prevWeightKg: 72.5, prevReps: 8 },
            { id: 's3_2', setNumber: 2, setType: 'working', weightKg: 75, reps: 8, rpe: 8.5, isCompleted: true, prevWeightKg: 72.5, prevReps: 8 },
            { id: 's3_3', setNumber: 3, setType: 'working', weightKg: 75, reps: 7, rpe: 9.5, isCompleted: true, prevWeightKg: 72.5, prevReps: 8 },
          ],
        },
        {
          id: 'el_3_2',
          exerciseId: 'overhead_press',
          exerciseName: 'Overhead Barbell Press',
          muscleGroup: 'Shoulders',
          sets: [
            { id: 's3_4', setNumber: 1, setType: 'working', weightKg: 50, reps: 8, rpe: 8.5, isCompleted: true, prevWeightKg: 47.5, prevReps: 8 },
            { id: 's3_5', setNumber: 2, setType: 'working', weightKg: 50, reps: 8, rpe: 9, isCompleted: true, prevWeightKg: 47.5, prevReps: 7 },
          ],
        },
      ],
    },

    // 7 days ago - Push
    {
      id: 'w_hist_4',
      name: 'Push Day A',
      splitType: 'Push',
      date: formatDate(7),
      startedAt: createISO(7, 17),
      completedAt: createISO(7, 18),
      durationSeconds: 3900,
      totalVolumeKg: 10420,
      prsBroken: 2,
      exerciseLogs: [
        {
          id: 'el_4_1',
          exerciseId: 'bench_press',
          exerciseName: 'Barbell Bench Press',
          muscleGroup: 'Chest',
          sets: [
            { id: 's4_1', setNumber: 1, setType: 'working', weightKg: 77.5, reps: 8, rpe: 8, isCompleted: true, prevWeightKg: 75, prevReps: 8 },
            { id: 's4_2', setNumber: 2, setType: 'working', weightKg: 77.5, reps: 8, rpe: 8.5, isCompleted: true, prevWeightKg: 75, prevReps: 8 },
            { id: 's4_3', setNumber: 3, setType: 'working', weightKg: 77.5, reps: 8, rpe: 9.5, isCompleted: true, prevWeightKg: 75, prevReps: 7 },
          ],
        },
        {
          id: 'el_4_2',
          exerciseId: 'overhead_press',
          exerciseName: 'Overhead Barbell Press',
          muscleGroup: 'Shoulders',
          sets: [
            { id: 's4_4', setNumber: 1, setType: 'working', weightKg: 52.5, reps: 8, rpe: 8.5, isCompleted: true, prevWeightKg: 50, prevReps: 8 },
            { id: 's4_5', setNumber: 2, setType: 'working', weightKg: 52.5, reps: 7, rpe: 9.5, isCompleted: true, prevWeightKg: 50, prevReps: 8 },
          ],
        },
      ],
    },

    // 2 days ago - Legs
    {
      id: 'w_hist_5',
      name: 'Legs & Core',
      splitType: 'Legs',
      date: formatDate(2),
      startedAt: createISO(2, 18),
      completedAt: createISO(2, 19),
      durationSeconds: 4100,
      totalVolumeKg: 13200,
      prsBroken: 1,
      exerciseLogs: [
        {
          id: 'el_5_1',
          exerciseId: 'barbell_squat',
          exerciseName: 'Barbell Back Squat',
          muscleGroup: 'Quads',
          sets: [
            { id: 's5_1', setNumber: 1, setType: 'working', weightKg: 100, reps: 8, rpe: 8, isCompleted: true, prevWeightKg: 95, prevReps: 8 },
            { id: 's5_2', setNumber: 2, setType: 'working', weightKg: 100, reps: 8, rpe: 8.5, isCompleted: true, prevWeightKg: 95, prevReps: 8 },
            { id: 's5_3', setNumber: 3, setType: 'working', weightKg: 100, reps: 8, rpe: 9, isCompleted: true, prevWeightKg: 95, prevReps: 8 },
          ],
        },
        {
          id: 'el_5_2',
          exerciseId: 'romanian_deadlift',
          exerciseName: 'Romanian Deadlift (RDL)',
          muscleGroup: 'Hamstrings',
          sets: [
            { id: 's5_4', setNumber: 1, setType: 'working', weightKg: 90, reps: 10, rpe: 8, isCompleted: true },
            { id: 's5_5', setNumber: 2, setType: 'working', weightKg: 90, reps: 10, rpe: 8.5, isCompleted: true },
          ],
        },
      ],
    },
  ];
}
