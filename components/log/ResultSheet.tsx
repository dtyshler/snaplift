'use client';

import { useState } from 'react';
import { Check, Edit3, CheckCircle } from 'lucide-react';
import type { AIAnalysisResult, EquipmentType } from '@/lib/types';
import { Button } from '@/components/shared/Button';
import { WeightInput } from './WeightInput';
import { SetsRepsInput } from './SetsRepsInput';
import { EQUIPMENT_LABELS } from '@/lib/utils';
import { useWorkoutStore } from '@/lib/workout-store';

interface ResultSheetProps {
  result: AIAnalysisResult;
  imageUrl: string;
  onLogged: () => void;
  onRetake: () => void;
}

export function ResultSheet({ result, imageUrl, onLogged, onRetake }: ResultSheetProps) {
  const { activeSession, addExerciseToSession, weightUnit } = useWorkoutStore();
  const [selectedExercise, setSelectedExercise] = useState(result.exerciseName);
  const [weight, setWeight] = useState(result.weight || 0);
  const [wUnit, setWUnit] = useState<'lbs' | 'kg'>(result.weightUnit || weightUnit);
  const [sets, setSets] = useState<number | undefined>(undefined);
  const [reps, setReps] = useState<number | undefined>(undefined);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(result.exerciseName);
  const [logging, setLogging] = useState(false);
  const [logged, setLogged] = useState(false);

  const isHighConfidence = result.confidence === 'high';
  const canLog = !!selectedExercise;

  const handleLog = async () => {
    if (!canLog) return;
    setLogging(true);

    if (activeSession) {
      await addExerciseToSession({
        exerciseName: selectedExercise,
        equipmentType: result.equipmentType as EquipmentType,
        weight,
        weightUnit: wUnit,
        sets,
        reps,
        imageUrl,
        confidence: result.confidence,
        userConfirmed: true,
      });
    }

    setLogged(true);
    setTimeout(onLogged, 900);
  };

  if (logged) {
    return (
      <div className="p-8 flex flex-col items-center justify-center gap-4 animate-scale-in">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center"
          style={{ backgroundColor: 'var(--color-success)' }}
        >
          <CheckCircle size={32} color="white" strokeWidth={2} />
        </div>
        <div className="text-center">
          <p className="font-semibold text-text">{selectedExercise}</p>
          <p className="text-sm text-3 mt-0.5">{weight > 0 ? `${weight} ${wUnit}` : 'Bodyweight'} logged</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-slide-up">
      {/* Captured image preview */}
      {imageUrl && (
        <div className="relative h-40 bg-[#0A0A0A] overflow-hidden">
          <img src={imageUrl} alt="Captured exercise" className="w-full h-full object-cover opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-app via-transparent to-transparent" />
        </div>
      )}

      <div className="p-5 space-y-5">
        {/* Confidence header */}
        <div>
          {isHighConfidence ? (
            <div className="flex items-center gap-2 mb-3">
              <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'var(--color-success)' }}>
                <Check size={12} color="white" strokeWidth={3} />
              </div>
              <span className="text-sm font-semibold text-text">Exercise Identified</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full ml-auto" style={{ background: 'var(--color-success)', color: 'white', opacity: 0.85 }}>
                High confidence
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">🤔</span>
              <span className="text-sm font-semibold text-text">What exercise is this?</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full ml-auto bg-surface-2 text-2">
                {result.confidence === 'medium' ? 'Medium' : 'Low'} confidence
              </span>
            </div>
          )}

          {/* Equipment & weight */}
          <div className="flex items-center gap-3 bg-surface rounded-xl p-3">
            <div className="flex-1">
              <p className="text-[11px] text-3 uppercase tracking-wide">Equipment</p>
              <p className="text-sm font-semibold text-text mt-0.5">
                {EQUIPMENT_LABELS[result.equipmentType] || result.equipmentType}
              </p>
            </div>
            {result.weight > 0 && (
              <div className="text-right border-l border-border pl-3">
                <p className="text-[11px] text-3 uppercase tracking-wide">Weight</p>
                <p className="text-sm font-semibold text-text mt-0.5">{result.weight} {result.weightUnit}</p>
              </div>
            )}
          </div>
        </div>

        {/* Exercise name — high confidence quick confirm */}
        {isHighConfidence && !editing ? (
          <div className="bg-surface rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-3 uppercase tracking-wide mb-1">Exercise</p>
              <p className="font-semibold text-text text-[16px]">{selectedExercise}</p>
            </div>
            <button
              onClick={() => setEditing(true)}
              className="w-9 h-9 rounded-xl bg-app flex items-center justify-center press-scale"
              aria-label="Edit exercise name"
            >
              <Edit3 size={16} color="var(--color-text-3)" strokeWidth={1.8} />
            </button>
          </div>
        ) : null}

        {/* Edit mode */}
        {editing && (
          <div className="animate-fade-in">
            <p className="text-[11px] text-3 uppercase tracking-wide mb-2">Exercise Name</p>
            <input
              type="text"
              value={editName}
              onChange={e => {
                setEditName(e.target.value);
                setSelectedExercise(e.target.value);
              }}
              className="w-full h-11 px-4 bg-surface rounded-xl border border-border text-sm font-medium text-text focus:border-accent transition-colors"
              style={{ outline: 'none' }}
              autoFocus
              onBlur={() => setEditing(false)}
            />
          </div>
        )}

        {/* Alternative exercises (low/medium confidence) */}
        {!isHighConfidence && (
          <div>
            <p className="text-[11px] text-3 uppercase tracking-wide mb-2">Suggested exercises</p>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {[result.exerciseName, ...(result.alternatives || [])].slice(0, 4).map((ex) => (
                <button
                  key={ex}
                  onClick={() => setSelectedExercise(ex)}
                  className={`p-3 rounded-xl text-left text-sm font-medium transition-all press-scale border ${
                    selectedExercise === ex
                      ? 'border-accent bg-accent-light text-accent'
                      : 'border-border bg-surface text-text'
                  }`}
                  style={selectedExercise === ex ? {
                    borderColor: 'var(--color-accent)',
                    backgroundColor: 'var(--color-accent-light)',
                    color: 'var(--color-accent)',
                  } : undefined}
                >
                  {selectedExercise === ex && <Check size={12} className="mb-1" style={{ color: 'var(--color-accent)' }} />}
                  {ex}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={!result.alternatives?.includes(selectedExercise) && selectedExercise !== result.exerciseName ? selectedExercise : ''}
              onChange={e => setSelectedExercise(e.target.value)}
              placeholder="Type your own exercise..."
              className="w-full h-10 px-4 bg-surface rounded-xl border border-border text-sm text-text placeholder:text-3 focus:border-accent transition-colors"
              style={{ outline: 'none' }}
            />
          </div>
        )}

        {/* Weight input */}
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

        {/* Actions */}
        {isHighConfidence && !editing ? (
          <div className="flex gap-3">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setEditing(true)}
            >
              <Edit3 size={16} />
              Edit
            </Button>
            <Button
              variant="primary"
              className="flex-2"
              style={{ flex: 2 }}
              onClick={handleLog}
              loading={logging}
              disabled={!canLog || !activeSession}
            >
              <Check size={16} />
              {activeSession ? 'Looks right' : 'Start session first'}
            </Button>
          </div>
        ) : (
          <Button
            variant="primary"
            fullWidth
            onClick={handleLog}
            loading={logging}
            disabled={!canLog || !activeSession}
          >
            {activeSession ? 'Log Exercise' : 'Start a session first'}
          </Button>
        )}

        {!activeSession && (
          <p className="text-center text-[12px] text-3">
            Go to Today tab and start a workout session to log exercises
          </p>
        )}

        <button onClick={onRetake} className="w-full text-center text-[13px] text-3 press-scale pb-2">
          Retake photo
        </button>
      </div>
    </div>
  );
}
