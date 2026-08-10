'use client';

import React, { useState } from 'react';
import { Layers, Plus, Dumbbell, Check, X } from 'lucide-react';
import { DailySplit, Exercise, MuscleGroup } from '@/types/workout';
import { WorkoutStore } from '@/lib/storage';

export const DailySplitsManager: React.FC = () => {
  const [splits, setSplits] = useState<DailySplit[]>(() => WorkoutStore.getSplits());
  const [allExercises, setAllExercises] = useState<Exercise[]>(() => WorkoutStore.getExercises());

  // Modals
  const [isCreateSplitOpen, setIsCreateSplitOpen] = useState(false);
  const [isCreateExerciseOpen, setIsCreateExerciseOpen] = useState(false);

  // New Split Form
  const [splitName, setSplitName] = useState('');
  const [splitType, setSplitType] = useState<DailySplit['type']>('Custom');
  const [selectedExerciseIds, setSelectedExerciseIds] = useState<string[]>([]);

  // New Exercise Form
  const [exName, setExName] = useState('');
  const [exMuscleGroup, setExMuscleGroup] = useState<MuscleGroup>('Chest');
  const [exEquipment, setExEquipment] = useState('Barbell');

  const handleSaveSplit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!splitName.trim()) return;

    const chosenExercises = allExercises.filter((ex) => selectedExerciseIds.includes(ex.id));

    const newSplit: DailySplit = {
      id: `split_${Date.now()}`,
      name: splitName.trim(),
      type: splitType,
      exercises: chosenExercises,
    };

    const updated = WorkoutStore.saveSplit(newSplit);
    setSplits(updated);

    // Reset Form
    setSplitName('');
    setSelectedExerciseIds([]);
    setIsCreateSplitOpen(false);
  };

  const handleSaveExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exName.trim()) return;

    const newEx: Exercise = {
      id: `custom_ex_${Date.now()}`,
      name: exName.trim(),
      muscleGroup: exMuscleGroup,
      equipment: exEquipment,
    };

    const updatedAll = WorkoutStore.addCustomExercise(newEx);
    setAllExercises(updatedAll);

    // Reset Form
    setExName('');
    setIsCreateExerciseOpen(false);
  };

  const toggleExerciseSelection = (id: string) => {
    setSelectedExerciseIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const muscleGroupsList: MuscleGroup[] = [
    'Chest',
    'Back',
    'Shoulders',
    'Biceps',
    'Triceps',
    'Quads',
    'Hamstrings',
    'Glutes',
    'Calves',
    'Abs',
    'Forearms',
  ];

  return (
    <div className="space-y-6 pb-24 animate-in fade-in">
      {/* Header & Actions Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-3xl border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
        <div>
          <div className="flex items-center space-x-2 text-zinc-900 font-bold text-base tracking-tight">
            <div className="w-8 h-8 rounded-xl bg-[#F0ECFF] text-[#6E4DFF] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <span>Daily Splits & Routines</span>
          </div>
          <p className="text-xs text-zinc-400 font-medium mt-1">
            Organize daily strength splits (PPL, Upper/Lower) and manage exercises.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            id="add-custom-exercise-btn"
            onClick={() => setIsCreateExerciseOpen(true)}
            className="px-3.5 py-2.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 font-bold text-xs text-zinc-700 transition-all flex items-center space-x-1.5"
          >
            <Dumbbell className="w-4 h-4 text-zinc-700" />
            <span>+ Exercise</span>
          </button>

          <button
            id="create-split-btn"
            onClick={() => setIsCreateSplitOpen(true)}
            className="px-4 py-2.5 rounded-2xl bg-[#8B72FF] hover:bg-[#785BFF] text-white font-bold text-xs flex items-center space-x-1.5 shadow-[0_4px_14px_rgba(139,114,255,0.3)] transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Create Split</span>
          </button>
        </div>
      </div>

      {/* Daily Splits List */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider px-1">
          Active Daily Splits ({splits.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {splits.map((split) => (
            <div
              key={split.id}
              className="bg-white rounded-3xl p-5 border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F0ECFF] text-[#6E4DFF]">
                  {split.type} Split
                </span>
                <span className="text-xs text-zinc-400 font-medium font-mono">
                  {split.exercises.length} Exercises
                </span>
              </div>

              <h4 className="text-base font-bold text-zinc-900 tracking-tight">
                {split.name}
              </h4>

              <div className="divide-y divide-zinc-50 border-t border-zinc-100 pt-2">
                {split.exercises.map((ex, idx) => (
                  <div key={ex.id || idx} className="py-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-800">{ex.name}</span>
                    <span className="text-[10px] font-semibold text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-full">
                      {ex.muscleGroup}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Exercise Master Library */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <h3 className="text-xs font-bold text-zinc-900 uppercase tracking-wider">
            Exercise Master Library ({allExercises.length})
          </h3>
          <button
            onClick={() => setIsCreateExerciseOpen(true)}
            className="text-xs font-bold text-[#8B72FF] hover:underline"
          >
            + Add Custom Exercise
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {allExercises.map((ex) => (
            <div
              key={ex.id}
              className="p-3 rounded-2xl border border-zinc-100 bg-zinc-50/50 flex flex-col justify-between"
            >
              <span className="text-xs font-bold text-zinc-900 line-clamp-1">{ex.name}</span>
              <span className="text-[10px] text-zinc-400 font-medium mt-1">
                {ex.muscleGroup} {ex.equipment ? `• ${ex.equipment}` : ''}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* CREATE NEW SPLIT MODAL */}
      {isCreateSplitOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSaveSplit}
            className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 border border-zinc-100 shadow-2xl max-h-[90vh] flex flex-col"
          >
            <div className="flex items-center justify-between mb-4 border-b border-zinc-100 pb-3">
              <h3 className="text-base font-bold text-zinc-900 tracking-tight">
                Create Daily Split
              </h3>
              <button
                type="button"
                onClick={() => setIsCreateSplitOpen(false)}
                className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto pr-1 flex-1">
              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                  Split Name
                </label>
                <input
                  type="text"
                  required
                  value={splitName}
                  onChange={(e) => setSplitName(e.target.value)}
                  placeholder="e.g., Heavy Push Focus"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 border-0 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-[#8B72FF] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                  Split Type
                </label>
                <select
                  value={splitType}
                  onChange={(e) => setSplitType(e.target.value as DailySplit['type'])}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 border-0 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-[#8B72FF] focus:bg-white focus:outline-none"
                >
                  <option value="Push">Push</option>
                  <option value="Pull">Pull</option>
                  <option value="Legs">Legs</option>
                  <option value="Upper">Upper</option>
                  <option value="Lower">Lower</option>
                  <option value="Full Body">Full Body</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                  Select Exercises ({selectedExerciseIds.length})
                </label>
                <div className="max-h-48 overflow-y-auto space-y-1.5 border border-zinc-100 rounded-2xl p-2 bg-zinc-50">
                  {allExercises.map((ex) => {
                    const isSelected = selectedExerciseIds.includes(ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => toggleExerciseSelection(ex.id)}
                        className={`w-full p-2.5 rounded-xl text-left text-xs font-bold flex items-center justify-between transition-all ${
                          isSelected
                            ? 'bg-[#F0ECFF] text-[#6E4DFF] border border-[#B3A1FF]/40'
                            : 'bg-white text-zinc-800 border border-zinc-100 hover:border-zinc-300'
                        }`}
                      >
                        <span>
                          {ex.name} <span className="text-[10px] font-medium text-zinc-400">({ex.muscleGroup})</span>
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-[#8B72FF]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 pt-4 border-t border-zinc-100 mt-4">
              <button
                type="button"
                onClick={() => setIsCreateSplitOpen(false)}
                className="flex-1 py-3 rounded-2xl border border-zinc-200 font-bold text-xs text-zinc-700 hover:bg-zinc-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 rounded-2xl bg-[#8B72FF] hover:bg-[#785BFF] text-white font-bold text-xs shadow-[0_4px_14px_rgba(139,114,255,0.35)] transition-all active:scale-95"
              >
                Save Daily Split
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CREATE NEW EXERCISE MODAL */}
      {isCreateExerciseOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveExercise}
            className="w-full max-w-md bg-white rounded-3xl p-6 border border-zinc-100 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h3 className="text-base font-bold text-zinc-900 tracking-tight">
                Add Custom Exercise
              </h3>
              <button
                type="button"
                onClick={() => setIsCreateExerciseOpen(false)}
                className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Exercise Name
              </label>
              <input
                type="text"
                required
                value={exName}
                onChange={(e) => setExName(e.target.value)}
                placeholder="e.g., Incline Cable Fly"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 border-0 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-[#8B72FF] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Primary Muscle Group
              </label>
              <select
                value={exMuscleGroup}
                onChange={(e) => setExMuscleGroup(e.target.value as MuscleGroup)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 border-0 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-[#8B72FF] focus:bg-white focus:outline-none"
              >
                {muscleGroupsList.map((mg) => (
                  <option key={mg} value={mg}>
                    {mg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                Equipment Type
              </label>
              <input
                type="text"
                value={exEquipment}
                onChange={(e) => setExEquipment(e.target.value)}
                placeholder="Barbell, Dumbbell, Cable, Machine..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-zinc-100 border-0 text-sm font-bold text-zinc-900 focus:ring-2 focus:ring-[#8B72FF] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCreateExerciseOpen(false)}
                className="flex-1 py-3 rounded-2xl border border-zinc-200 font-bold text-xs text-zinc-700 hover:bg-zinc-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 rounded-2xl bg-[#8B72FF] hover:bg-[#785BFF] text-white font-bold text-xs shadow-[0_4px_14px_rgba(139,114,255,0.35)] transition-all active:scale-95"
              >
                Add Exercise
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
