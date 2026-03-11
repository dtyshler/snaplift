'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import type { EquipmentType } from '@/lib/types';
import { Button } from '@/components/shared/Button';
import { WeightInput } from './WeightInput';
import { SetsRepsInput } from './SetsRepsInput';
import { EQUIPMENT_LABELS } from '@/lib/utils';
import { useWorkoutStore } from '@/lib/workout-store';

const EQUIPMENT_TYPES: EquipmentType[] = [
  'barbell', 'dumbbell', 'cable_machine', 'plate_loaded_machine',
  'smith_machine', 'bodyweight', 'resistance_band', 'kettlebell', 'other',
];

const COMMON_EXERCISES = [
  'Bench Press', 'Squat', 'Deadlift', 'Lat Pulldown', 'Shoulder Press',
  'Bicep Curl', 'Tricep Pushdown', 'Leg Press', 'Cable Row', 'Chest Fly',
  'Pull Up', 'Dip', 'Leg Extension', 'Hamstring Curl', 'Calf Raise',
];

interface ManualEntryProps {
  onLogged: () => void;
  onCancel: () => void;
}

export function ManualEntry({ onLogged, onCancel }: ManualEntryProps) {
  const { activeSession, addExerciseToSession, weightUnit } = useWorkoutStore();
  const [exerciseName, setExerciseName] = useState('');
  const [equipment, setEquipment] = useState<EquipmentType>('barbell');
  const [weight, setWeight] = useState(0);
  const [wUnit, setWUnit] = useState<'lbs' | 'kg'>(weightUnit);
  const [sets, setSets] = useState<number | undefined>(undefined);
  const [reps, setReps] = useState<number | undefined>(undefined);
  const [logging, setLogging] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filtered = COMMON_EXERCISES.filter(e =>
    exerciseName && e.toLowerCase().includes(exerciseName.toLowerCase())
  );

  const handleLog = async () => {
    if (!exerciseName.trim() || !activeSession) return;
    setLogging(true);

    await addExerciseToSession({
      exerciseName: exerciseName.trim(),
      equipmentType: equipment,
      weight,
      weightUnit: wUnit,
      sets,
      reps,
      confidence: 'high',
      userConfirmed: true,
    });

    setTimeout(onLogged, 300);
  };

  return (
    <div className="p-5 space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-text">Manual Entry</h3>
        <button onClick={onCancel} className="text-sm text-3 press-scale">Cancel</button>
      </div>

      {/* Exercise name */}
      <div className="relative">
        <p className="text-[11px] text-3 uppercase tracking-wide mb-2">Exercise</p>
        <input
          type="text"
          value={exerciseName}
          onChange={e => {
            setExerciseName(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          placeholder="e.g. Bench Press"
          className="w-full h-11 px-4 bg-surface rounded-xl border border-border text-sm font-medium text-text placeholder:text-3 focus:border-accent transition-colors"
          style={{ outline: 'none' }}
          autoFocus
        />
        {showSuggestions && filtered.length > 0 && (
          <div className="absolute top-full left-0 right-0 z-20 bg-app rounded-xl border border-border shadow-card-hover mt-1 overflow-hidden">
            {filtered.slice(0, 5).map(ex => (
              <button
                key={ex}
                onMouseDown={() => {
                  setExerciseName(ex);
                  setShowSuggestions(false);
                }}
                className="w-full text-left px-4 py-3 text-sm text-text hover:bg-surface transition-colors border-b border-border last:border-0"
              >
                {ex}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Equipment type */}
      <div>
        <p className="text-[11px] text-3 uppercase tracking-wide mb-2">Equipment</p>
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-0 scrollbar-hide">
          {EQUIPMENT_TYPES.map(eq => (
            <button
              key={eq}
              onClick={() => setEquipment(eq)}
              className={`flex-shrink-0 h-9 px-3 rounded-full text-[12px] font-medium border transition-all press-scale ${
                equipment === eq
                  ? 'text-white border-transparent'
                  : 'bg-surface text-2 border-border'
              }`}
              style={equipment === eq ? { backgroundColor: 'var(--color-accent)', borderColor: 'var(--color-accent)' } : undefined}
            >
              {EQUIPMENT_LABELS[eq]}
            </button>
          ))}
        </div>
      </div>

      {/* Weight */}
      <WeightInput
        weight={weight}
        unit={wUnit}
        onWeightChange={setWeight}
        onUnitChange={setWUnit}
      />

      {/* Sets & Reps */}
      <SetsRepsInput
        sets={sets}
        reps={reps}
        onSetsChange={setSets}
        onRepsChange={setReps}
      />

      {/* Log button */}
      <Button
        variant="primary"
        fullWidth
        size="lg"
        onClick={handleLog}
        loading={logging}
        disabled={!exerciseName.trim() || !activeSession}
      >
        <Check size={18} />
        {activeSession ? 'Log Exercise' : 'Start a session first'}
      </Button>

      {!activeSession && (
        <p className="text-center text-[12px] text-3">Go to Today tab to start a session</p>
      )}
    </div>
  );
}
